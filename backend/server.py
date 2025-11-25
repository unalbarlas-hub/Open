from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get('ACCESS_TOKEN_EXPIRE_MINUTES', 10080))

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PlayerCreate(BaseModel):
    company_name: str
    role: str  # owner, accountant, ticketer, driver

class Player(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    company_name: str
    role: str
    level: int = 1
    xp: int = 0
    balance: float = 10000.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CompanyCreate(BaseModel):
    name: str
    tax_number: str
    tax_office: str
    iban: str
    authorized_person_name: str
    authorized_person_phone: str
    authorized_person_email: str
    address: Optional[str] = ""
    trade_registry_number: Optional[str] = ""

class Company(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    owner_player_id: str
    name: str
    tax_number: str = ""
    tax_office: str = ""
    iban: str = ""
    authorized_person_name: str = ""
    authorized_person_phone: str = ""
    authorized_person_email: str = ""
    address: str = ""
    trade_registry_number: str = ""
    balance: float = 50000.0
    level: int = 1
    total_revenue: float = 0.0
    platform_commission_percent: float = 5.0  # Abilet komisyonu
    agent_commission_percent: float = 10.0  # Biletçi komisyonu
    onboarding_completed: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BusCreate(BaseModel):
    plate_number: str
    capacity: int  # Çift katlı otobüsler için max 78
    purchase_price: float

class Bus(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    plate_number: str
    capacity: int
    condition: float = 100.0
    purchase_price: float
    current_value: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RouteCreate(BaseModel):
    from_city: str
    to_city: str
    distance: float
    base_price: float
    bus_id: Optional[str] = None

class RouteUpdate(BaseModel):
    from_city: Optional[str] = None
    to_city: Optional[str] = None
    distance: Optional[float] = None
    base_price: Optional[float] = None
    bus_id: Optional[str] = None
    is_active: Optional[bool] = None

class Route(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    reference_number: str = ""  # RT-YYYYMMDD-XXXX formatında
    company_id: str
    bus_id: Optional[str] = None
    from_city: str
    to_city: str
    distance: float
    base_price: float
    is_active: bool = True
    version: int = 1  # Rota değişikliği takibi için
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: Optional[datetime] = None

class TicketSell(BaseModel):
    route_id: str
    passenger_name: str
    passenger_id_number: str  # TC No - zorunlu
    passenger_email: str  # Email - zorunlu
    passenger_phone: str  # Telefon - zorunlu
    passenger_nationality: Optional[str] = "Türkiye Cumhuriyeti Vatandaşı"
    seat_number: int
    price: float

class Ticket(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ticket_number: str = ""  # TKT-YYYYMMDD-XXXX formatında
    route_id: str
    route_reference_number: str = ""  # Rotanın referans numarası
    seller_player_id: str
    company_id: str
    passenger_name: str
    passenger_id_number: str
    passenger_email: str
    passenger_phone: str
    passenger_nationality: str = "Türkiye Cumhuriyeti Vatandaşı"
    seat_number: int
    price: float
    platform_commission: float  # Abilet %5
    agent_commission: float  # Biletçi %10
    total_deductions: float
    company_net_revenue: float  # Şirket net %85
    agent_earning: float  # Biletçi kazancı
    sale_timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "sold"
    invoice_number: str = ""

class Invoice(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ticket_id: str
    amount: float
    commission_deducted: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AIPricingSuggestion(BaseModel):
    route_id: str
    current_demand: str = "medium"  # low, medium, high

class AIDemandForecast(BaseModel):
    route_id: str
    days_ahead: int = 7

class AIBusinessInsight(BaseModel):
    company_id: str
    focus_area: str = "general"  # general, revenue, efficiency

# ==================== HELPER FUNCTIONS ====================

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Hash password
    hashed = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt())
    
    user = User(
        email=user_data.email,
        name=user_data.name
    )
    
    user_dict = user.model_dump()
    user_dict['password_hash'] = hashed.decode('utf-8')
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    token = create_access_token({"sub": user.id, "email": user.email})
    
    return {"user": user, "token": token}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not bcrypt.checkpw(credentials.password.encode('utf-8'), user['password_hash'].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": user['id'], "email": user['email']})
    
    user_obj = User(id=user['id'], email=user['email'], name=user['name'])
    
    return {"user": user_obj, "token": token}

@api_router.get("/auth/me")
async def get_me(user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ==================== PLAYER ENDPOINTS ====================

@api_router.post("/players", response_model=Player)
async def create_player(player_data: PlayerCreate, user_id: str = Depends(get_current_user)):
    player = Player(
        user_id=user_id,
        company_name=player_data.company_name,
        role=player_data.role
    )
    
    player_dict = player.model_dump()
    player_dict['created_at'] = player_dict['created_at'].isoformat()
    
    await db.players.insert_one(player_dict)
    
    # If owner, create basic company (onboarding will complete it)
    if player_data.role == "owner":
        company = Company(
            owner_player_id=player.id,
            name=player_data.company_name,
            onboarding_completed=False
        )
        company_dict = company.model_dump()
        company_dict['created_at'] = company_dict['created_at'].isoformat()
        await db.companies.insert_one(company_dict)
    
    return player

@api_router.get("/players/me", response_model=List[Player])
async def get_my_players(user_id: str = Depends(get_current_user)):
    players = await db.players.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    for p in players:
        if isinstance(p['created_at'], str):
            p['created_at'] = datetime.fromisoformat(p['created_at'])
    return players

@api_router.get("/players/{player_id}", response_model=Player)
async def get_player(player_id: str, user_id: str = Depends(get_current_user)):
    player = await db.players.find_one({"id": player_id}, {"_id": 0})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    if isinstance(player['created_at'], str):
        player['created_at'] = datetime.fromisoformat(player['created_at'])
    return player

# ==================== COMPANY ENDPOINTS ====================

@api_router.post("/companies/{company_id}/complete-onboarding")
async def complete_company_onboarding(
    company_id: str,
    company_data: CompanyCreate,
    user_id: str = Depends(get_current_user)
):
    company = await db.companies.find_one({"id": company_id})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Update company with full details
    update_data = {
        "name": company_data.name,
        "tax_number": company_data.tax_number,
        "tax_office": company_data.tax_office,
        "iban": company_data.iban,
        "authorized_person_name": company_data.authorized_person_name,
        "authorized_person_phone": company_data.authorized_person_phone,
        "authorized_person_email": company_data.authorized_person_email,
        "address": company_data.address,
        "trade_registry_number": company_data.trade_registry_number,
        "onboarding_completed": True
    }
    
    await db.companies.update_one({"id": company_id}, {"$set": update_data})
    
    updated_company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if isinstance(updated_company['created_at'], str):
        updated_company['created_at'] = datetime.fromisoformat(updated_company['created_at'])
    
    return updated_company

@api_router.get("/companies/my")
async def get_my_companies(user_id: str = Depends(get_current_user)):
    players = await db.players.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    player_ids = [p['id'] for p in players]
    
    companies = await db.companies.find({"owner_player_id": {"$in": player_ids}}, {"_id": 0}).to_list(100)
    for c in companies:
        if isinstance(c['created_at'], str):
            c['created_at'] = datetime.fromisoformat(c['created_at'])
    return companies

@api_router.get("/companies/{company_id}")
async def get_company(company_id: str, user_id: str = Depends(get_current_user)):
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    # Check authorization
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    if isinstance(company['created_at'], str):
        company['created_at'] = datetime.fromisoformat(company['created_at'])
    return company

# ==================== BUS ENDPOINTS ====================

@api_router.post("/buses", response_model=Bus)
async def create_bus(bus_data: BusCreate, company_id: str, is_purchase: bool = True, user_id: str = Depends(get_current_user)):
    # Verify company ownership
    company = await db.companies.find_one({"id": company_id})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Check if purchasing (not just adding existing bus)
    if is_purchase:
        if company['balance'] < bus_data.purchase_price:
            raise HTTPException(status_code=400, detail="Insufficient company balance")
    
    bus = Bus(
        company_id=company_id,
        plate_number=bus_data.plate_number,
        capacity=bus_data.capacity,
        purchase_price=bus_data.purchase_price if is_purchase else 0,
        current_value=bus_data.purchase_price
    )
    
    bus_dict = bus.model_dump()
    bus_dict['created_at'] = bus_dict['created_at'].isoformat()
    
    await db.buses.insert_one(bus_dict)
    
    # Deduct from company balance only if purchasing
    if is_purchase:
        await db.companies.update_one(
            {"id": company_id},
            {"$inc": {"balance": -bus_data.purchase_price}}
        )
    
    return bus

@api_router.get("/buses/company/{company_id}", response_model=List[Bus])
async def get_company_buses(company_id: str, user_id: str = Depends(get_current_user)):
    # Verify authorization
    company = await db.companies.find_one({"id": company_id})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    buses = await db.buses.find({"company_id": company_id}, {"_id": 0}).to_list(100)
    for b in buses:
        if isinstance(b['created_at'], str):
            b['created_at'] = datetime.fromisoformat(b['created_at'])
    return buses

# ==================== ROUTE ENDPOINTS ====================

@api_router.post("/routes", response_model=Route)
async def create_route(route_data: RouteCreate, company_id: str, user_id: str = Depends(get_current_user)):
    # Verify company ownership
    company = await db.companies.find_one({"id": company_id})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # If bus_id provided, verify it belongs to company
    if route_data.bus_id:
        bus = await db.buses.find_one({"id": route_data.bus_id})
        if not bus or bus['company_id'] != company_id:
            raise HTTPException(status_code=404, detail="Bus not found or doesn't belong to company")
    
    # Generate unique reference number
    reference_number = f"RT-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
    
    route = Route(
        reference_number=reference_number,
        company_id=company_id,
        bus_id=route_data.bus_id,
        from_city=route_data.from_city,
        to_city=route_data.to_city,
        distance=route_data.distance,
        base_price=route_data.base_price
    )
    
    route_dict = route.model_dump()
    route_dict['created_at'] = route_dict['created_at'].isoformat()
    
    await db.routes.insert_one(route_dict)
    return route

@api_router.get("/routes/company/{company_id}", response_model=List[Route])
async def get_company_routes(company_id: str, user_id: str = Depends(get_current_user)):
    company = await db.companies.find_one({"id": company_id})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    routes = await db.routes.find({"company_id": company_id}, {"_id": 0}).to_list(100)
    for r in routes:
        if isinstance(r['created_at'], str):
            r['created_at'] = datetime.fromisoformat(r['created_at'])
    return routes

@api_router.get("/routes/active/{company_id}", response_model=List[Route])
async def get_active_routes(company_id: str):
    routes = await db.routes.find({"company_id": company_id, "is_active": True}, {"_id": 0}).to_list(100)
    for r in routes:
        if isinstance(r['created_at'], str):
            r['created_at'] = datetime.fromisoformat(r['created_at'])
    return routes

@api_router.get("/routes/bus/{bus_id}", response_model=List[Route])
async def get_bus_routes(bus_id: str, user_id: str = Depends(get_current_user)):
    # Verify bus ownership
    bus = await db.buses.find_one({"id": bus_id})
    if not bus:
        raise HTTPException(status_code=404, detail="Bus not found")
    
    company = await db.companies.find_one({"id": bus['company_id']})
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    routes = await db.routes.find({"bus_id": bus_id}, {"_id": 0}).to_list(100)
    for r in routes:
        if isinstance(r['created_at'], str):
            r['created_at'] = datetime.fromisoformat(r['created_at'])
    return routes

@api_router.put("/routes/{route_id}")
async def update_route(route_id: str, route_data: RouteUpdate, user_id: str = Depends(get_current_user)):
    # Get existing route
    route = await db.routes.find_one({"id": route_id})
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    
    # Verify authorization
    company = await db.companies.find_one({"id": route['company_id']})
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Update only provided fields
    update_data = {k: v for k, v in route_data.model_dump().items() if v is not None}
    
    if update_data:
        update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
        update_data['version'] = route.get('version', 1) + 1
        
        await db.routes.update_one({"id": route_id}, {"$set": update_data})
    
    updated_route = await db.routes.find_one({"id": route_id}, {"_id": 0})
    if isinstance(updated_route.get('created_at'), str):
        updated_route['created_at'] = datetime.fromisoformat(updated_route['created_at'])
    if updated_route.get('updated_at') and isinstance(updated_route['updated_at'], str):
        updated_route['updated_at'] = datetime.fromisoformat(updated_route['updated_at'])
    
    return updated_route

# ==================== TICKET ENDPOINTS ====================

@api_router.post("/tickets/sell", response_model=Ticket)
async def sell_ticket(ticket_data: TicketSell, player_id: str, user_id: str = Depends(get_current_user)):
    # Verify player
    player = await db.players.find_one({"id": player_id})
    if not player or player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Get route
    route = await db.routes.find_one({"id": ticket_data.route_id})
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    
    # Get company
    company = await db.companies.find_one({"id": route['company_id']})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    # Calculate commissions (Abilet transparent commission system)
    platform_commission_percent = company.get('platform_commission_percent', 5.0)
    agent_commission_percent = company.get('agent_commission_percent', 10.0)
    
    platform_commission = ticket_data.price * (platform_commission_percent / 100)  # Abilet %5
    agent_commission = ticket_data.price * (agent_commission_percent / 100)  # Biletçi %10
    total_deductions = platform_commission + agent_commission
    company_net_revenue = ticket_data.price - total_deductions  # Şirket net %85
    
    # Generate ticket and invoice numbers
    ticket_number = f"TKT-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
    invoice_number = f"ABL-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
    
    # Create ticket
    ticket = Ticket(
        ticket_number=ticket_number,
        route_id=ticket_data.route_id,
        route_reference_number=route.get('reference_number', ''),
        company_id=route['company_id'],
        seller_player_id=player_id,
        passenger_name=ticket_data.passenger_name,
        passenger_id_number=ticket_data.passenger_id_number,
        passenger_email=ticket_data.passenger_email,
        passenger_phone=ticket_data.passenger_phone,
        passenger_nationality=ticket_data.passenger_nationality,
        seat_number=ticket_data.seat_number,
        price=ticket_data.price,
        platform_commission=platform_commission,
        agent_commission=agent_commission,
        total_deductions=total_deductions,
        company_net_revenue=company_net_revenue,
        agent_earning=agent_commission,
        invoice_number=invoice_number
    )
    
    ticket_dict = ticket.model_dump()
    ticket_dict['sale_timestamp'] = ticket_dict['sale_timestamp'].isoformat()
    
    await db.tickets.insert_one(ticket_dict)
    
    # Create invoice
    invoice = Invoice(
        ticket_id=ticket.id,
        amount=ticket_data.price,
        commission_deducted=total_deductions
    )
    
    invoice_dict = invoice.model_dump()
    invoice_dict['created_at'] = invoice_dict['created_at'].isoformat()
    
    await db.invoices.insert_one(invoice_dict)
    
    # Update company balance and revenue
    await db.companies.update_one(
        {"id": route['company_id']},
        {
            "$inc": {
                "balance": company_net_revenue,
                "total_revenue": ticket_data.price
            }
        }
    )
    
    # Give XP and earnings to player (agent gets their commission)
    xp_gain = int(ticket_data.price / 10)  # 10 TL = 1 XP
    await db.players.update_one(
        {"id": player_id},
        {"$inc": {"xp": xp_gain, "balance": agent_commission}}
    )
    
    return ticket

@api_router.get("/tickets/player/{player_id}", response_model=List[Ticket])
async def get_player_tickets(player_id: str, user_id: str = Depends(get_current_user)):
    player = await db.players.find_one({"id": player_id})
    if not player or player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    tickets = await db.tickets.find({"seller_player_id": player_id}, {"_id": 0}).to_list(100)
    for t in tickets:
        if isinstance(t['sale_timestamp'], str):
            t['sale_timestamp'] = datetime.fromisoformat(t['sale_timestamp'])
    return tickets

@api_router.get("/tickets/occupied-seats/{route_id}")
async def get_occupied_seats(route_id: str):
    """Get occupied seat numbers for a specific route"""
    tickets = await db.tickets.find({"route_id": route_id, "status": "sold"}, {"_id": 0, "seat_number": 1}).to_list(1000)
    occupied_seats = [t['seat_number'] for t in tickets]
    return {"route_id": route_id, "occupied_seats": occupied_seats}

@api_router.get("/tickets/verify/{ticket_number}")
async def verify_ticket(ticket_number: str):
    """Verify ticket by ticket number (for QR code scanning)"""
    ticket = await db.tickets.find_one({"ticket_number": ticket_number}, {"_id": 0})
    if not ticket:
        return {"valid": False, "message": "Bilet bulunamadı"}
    
    # Get route info
    route = await db.routes.find_one({"id": ticket['route_id']}, {"_id": 0})
    
    return {
        "valid": True,
        "ticket": ticket,
        "route": route,
        "message": "Bilet geçerli"
    }

# ==================== AI ENDPOINTS (CLAUDE) ====================

@api_router.post("/ai/pricing-suggestion")
async def get_pricing_suggestion(data: AIPricingSuggestion, user_id: str = Depends(get_current_user)):
    route = await db.routes.find_one({"id": data.route_id}, {"_id": 0})
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    
    # Initialize Claude
    chat = LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id=f"pricing_{data.route_id}",
        system_message="You are a pricing expert for a bus company. Provide data-driven pricing suggestions."
    ).with_model("anthropic", "claude-3-7-sonnet-20250219")
    
    prompt = f"""
    Route: {route['from_city']} to {route['to_city']}
    Distance: {route['distance']} km
    Current base price: {route['base_price']} TL
    Current demand: {data.current_demand}
    
    Suggest an optimal price for this route considering the demand level.
    Provide a specific price recommendation and brief explanation (max 3 sentences).
    """
    
    message = UserMessage(text=prompt)
    response = await chat.send_message(message)
    
    return {"suggestion": response, "route": route}

@api_router.post("/ai/demand-forecast")
async def get_demand_forecast(data: AIDemandForecast, user_id: str = Depends(get_current_user)):
    route = await db.routes.find_one({"id": data.route_id}, {"_id": 0})
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    
    # Get historical tickets
    tickets = await db.tickets.find({"route_id": data.route_id}, {"_id": 0}).to_list(1000)
    
    chat = LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id=f"forecast_{data.route_id}",
        system_message="You are a demand forecasting expert for transportation."
    ).with_model("anthropic", "claude-3-7-sonnet-20250219")
    
    prompt = f"""
    Route: {route['from_city']} to {route['to_city']}
    Historical sales: {len(tickets)} tickets
    Forecast period: Next {data.days_ahead} days
    
    Provide a demand forecast (low/medium/high) for each of the next {data.days_ahead} days.
    Format: Day 1: [level], Day 2: [level], etc.
    """
    
    message = UserMessage(text=prompt)
    response = await chat.send_message(message)
    
    return {"forecast": response, "route": route}

@api_router.post("/ai/route-suggestions")
async def get_route_suggestions(company_id: str, user_id: str = Depends(get_current_user)):
    """AI-powered route suggestions based on company data and market analysis"""
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    # Verify authorization
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Get company buses and existing routes
    buses = await db.buses.find({"company_id": company_id}, {"_id": 0}).to_list(100)
    routes = await db.routes.find({"company_id": company_id}, {"_id": 0}).to_list(100)
    
    chat = LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id=f"route_suggest_{company_id}",
        system_message="You are a transportation route planning expert. Suggest profitable bus routes."
    ).with_model("anthropic", "claude-3-7-sonnet-20250219")
    
    prompt = f"""
    Company: {company['name']}
    Fleet size: {len(buses)} buses
    Bus capacities: {[b.get('capacity') for b in buses]}
    Current routes: {len(routes)} active routes
    Current routes list: {[f"{r['from_city']}-{r['to_city']}" for r in routes]}
    
    Suggest 3 profitable bus routes for Turkey market with:
    1. Popular city pairs with high demand
    2. Optimal distance (200-600 km ideal)
    3. Suggested base ticket price
    4. Expected profitability
    
    Format each suggestion as:
    Route X: [From] → [To]
    Distance: [X] km
    Suggested Price: [X] TL
    Reason: [Brief explanation]
    """
    
    message = UserMessage(text=prompt)
    response = await chat.send_message(message)
    
    return {
        "suggestions": response,
        "company": company,
        "fleet_count": len(buses),
        "existing_routes": len(routes)
    }

@api_router.post("/ai/route-and-pricing")
async def get_route_and_pricing(route_id: str, bus_id: Optional[str] = None, user_id: str = Depends(get_current_user)):
    """Combined AI suggestion for both route optimization and pricing"""
    route = await db.routes.find_one({"id": route_id}, {"_id": 0})
    if not route:
        raise HTTPException(status_code=404, detail="Route not found")
    
    bus = None
    if bus_id:
        bus = await db.buses.find_one({"id": bus_id}, {"_id": 0})
    elif route.get('bus_id'):
        bus = await db.buses.find_one({"id": route['bus_id']}, {"_id": 0})
    
    # Get historical data
    tickets = await db.tickets.find({"route_id": route_id}, {"_id": 0}).to_list(1000)
    
    chat = LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id=f"route_pricing_{route_id}",
        system_message="You are an expert in transportation pricing and route optimization."
    ).with_model("anthropic", "claude-3-7-sonnet-20250219")
    
    prompt = f"""
    Route: {route['from_city']} → {route['to_city']}
    Distance: {route['distance']} km
    Current Price: {route['base_price']} TL
    Bus Capacity: {bus.get('capacity', 'N/A') if bus else 'Not assigned'} seats
    Historical Sales: {len(tickets)} tickets sold
    
    Provide comprehensive suggestions:
    1. Optimal pricing strategy (considering distance and demand)
    2. Best departure times (if applicable)
    3. Seasonal pricing recommendations
    4. Profitability improvements
    
    Keep response concise (max 4 points).
    """
    
    message = UserMessage(text=prompt)
    response = await chat.send_message(message)
    
    return {
        "route_optimization": response,
        "route": route,
        "bus": bus,
        "sales_history": len(tickets)
    }

@api_router.post("/ai/business-insight")
async def get_business_insight(data: AIBusinessInsight, user_id: str = Depends(get_current_user)):
    company = await db.companies.find_one({"id": data.company_id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    # Verify authorization
    player = await db.players.find_one({"id": company['owner_player_id']})
    if player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Get company data
    buses = await db.buses.find({"company_id": data.company_id}, {"_id": 0}).to_list(100)
    routes = await db.routes.find({"company_id": data.company_id}, {"_id": 0}).to_list(100)
    
    chat = LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id=f"insight_{data.company_id}",
        system_message="You are a business consultant specializing in transportation companies."
    ).with_model("anthropic", "claude-3-7-sonnet-20250219")
    
    prompt = f"""
    Company: {company['name']}
    Current balance: {company['balance']} TL
    Total revenue: {company['total_revenue']} TL
    Level: {company['level']}
    Fleet size: {len(buses)} buses
    Active routes: {len(routes)} routes
    Focus area: {data.focus_area}
    
    Provide 3 actionable business insights to improve the company performance.
    Keep each insight to 2 sentences maximum.
    """
    
    message = UserMessage(text=prompt)
    response = await chat.send_message(message)
    
    return {"insights": response, "company": company}

# ==================== POPULAR ROUTES ENDPOINTS ====================

@api_router.get("/routes/popular/{company_id}")
async def get_popular_routes(company_id: str, user_id: str = Depends(get_current_user)):
    """Get popular routes based on sales, revenue, and manual highlighting"""
    company = await db.companies.find_one({"id": company_id})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    # Get all routes
    routes = await db.routes.find({"company_id": company_id}, {"_id": 0}).to_list(100)
    
    # Get tickets for last 30 days
    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    
    route_stats = []
    for route in routes:
        # Count tickets and revenue for this route
        tickets = await db.tickets.find({
            "route_id": route['id'],
            "sale_timestamp": {"$gte": thirty_days_ago.isoformat()}
        }, {"_id": 0}).to_list(1000)
        
        total_tickets = len(tickets)
        total_revenue = sum(t.get('price', 0) for t in tickets)
        
        route_stats.append({
            "route": route,
            "total_tickets_sold": total_tickets,
            "total_revenue": total_revenue,
            "is_popular": total_tickets > 10 or total_revenue > 5000
        })
    
    # Sort by revenue (highest first)
    route_stats.sort(key=lambda x: x['total_revenue'], reverse=True)
    
    return {
        "popular_routes": route_stats[:5],  # Top 5
        "all_routes_stats": route_stats
    }

# ==================== STATS ENDPOINTS ====================

@api_router.get("/stats/dashboard/{player_id}")
async def get_dashboard_stats(player_id: str, user_id: str = Depends(get_current_user)):
    player = await db.players.find_one({"id": player_id}, {"_id": 0})
    if not player or player['user_id'] != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Get player's company
    company = None
    if player['role'] == 'owner':
        company = await db.companies.find_one({"owner_player_id": player_id}, {"_id": 0})
    
    # Get tickets sold by this player
    tickets = await db.tickets.find({"seller_player_id": player_id}, {"_id": 0}).to_list(1000)
    
    total_sales = sum(t['price'] for t in tickets)
    total_tickets = len(tickets)
    
    return {
        "player": player,
        "company": company,
        "total_tickets_sold": total_tickets,
        "total_sales": total_sales,
        "xp_to_next_level": (player['level'] * 1000) - player['xp']
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()