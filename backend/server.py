from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
from passlib.context import CryptContext
import jwt
from bson import ObjectId
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
JWT_SECRET = os.environ.get('JWT_SECRET', 'super-secret-key')
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Create the main app
app = FastAPI(title="Seyahat Uygulaması API")
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: Optional[str] = None
    phone: Optional[str] = None
    password_hash: Optional[str] = None
    full_name: str
    auth_provider: str = "email"  # email, google, apple, phone
    created_at: datetime = Field(default_factory=datetime.utcnow)
    profile_image: Optional[str] = None

class UserRegister(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    password: Optional[str] = None
    full_name: str
    auth_provider: str = "email"

class UserLogin(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    password: str

class TokenResponse(BaseModel):
    access_token: str
    user: Dict[str, Any]

class City(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    country: str = "Türkiye"
    coordinates: Dict[str, float]  # {"lat": 41.0, "lng": 29.0}

class Company(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    logo: Optional[str] = None
    rating: float = 4.0
    vehicle_types: List[str] = ["otobüs", "minibüs"]

class Trip(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    company_name: str
    from_city: str
    to_city: str
    departure_time: datetime
    arrival_time: datetime
    duration_minutes: int
    price: float
    vehicle_type: str  # otobüs, minibüs
    available_seats: int
    total_seats: int
    amenities: List[str] = []
    seat_layout: str = "2+2"  # 2+1, 2+2, 1+2

class SeatMap(BaseModel):
    trip_id: str
    seats: List[Dict[str, Any]]  # [{"number": 1, "status": "available", "gender": null}]

class BookingCreate(BaseModel):
    trip_id: str
    user_id: str
    passenger_name: str
    passenger_phone: str
    passenger_email: Optional[str] = None
    seat_numbers: List[int]
    total_price: float

class Booking(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    trip_id: str
    user_id: str
    passenger_name: str
    passenger_phone: str
    passenger_email: Optional[str] = None
    seat_numbers: List[int]
    total_price: float
    payment_status: str = "pending"  # pending, completed, failed
    booking_status: str = "active"  # active, cancelled
    qr_code: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class SearchTrips(BaseModel):
    from_city: str
    to_city: str
    date: str  # YYYY-MM-DD
    vehicle_type: Optional[str] = None

class AITravelRequest(BaseModel):
    message: str
    user_id: Optional[str] = None
    context: Optional[Dict[str, Any]] = None

# ==================== UTILITIES ====================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=30)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm="HS256")
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== ENDPOINTS ====================

@api_router.get("/")
async def root():
    return {"message": "Seyahat Uygulaması API v1.0", "status": "running"}

# ===== AUTH ENDPOINTS =====

@api_router.post("/auth/register", response_model=TokenResponse)
async def register_user(user_data: UserRegister):
    # Check if user exists
    existing_user = None
    if user_data.email:
        existing_user = await db.users.find_one({"email": user_data.email})
    elif user_data.phone:
        existing_user = await db.users.find_one({"phone": user_data.phone})
    
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Create user
    user_dict = user_data.dict()
    if user_data.password:
        user_dict["password_hash"] = hash_password(user_data.password)
        del user_dict["password"]
    
    user = User(**user_dict)
    await db.users.insert_one(user.dict())
    
    # Create token
    token = create_access_token({"sub": user.id})
    
    user_response = user.dict()
    user_response.pop("password_hash", None)
    
    return {"access_token": token, "user": user_response}

@api_router.post("/auth/login", response_model=TokenResponse)
async def login_user(login_data: UserLogin):
    # Find user
    user = None
    if login_data.email:
        user = await db.users.find_one({"email": login_data.email})
    elif login_data.phone:
        user = await db.users.find_one({"phone": login_data.phone})
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify password
    if not verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Create token
    token = create_access_token({"sub": user["id"]})
    
    user.pop("password_hash", None)
    user.pop("_id", None)
    
    return {"access_token": token, "user": user}

@api_router.get("/auth/me")
async def get_me(current_user: Dict = Depends(get_current_user)):
    current_user.pop("password_hash", None)
    current_user.pop("_id", None)
    return current_user

# ===== CITIES ENDPOINTS =====

@api_router.get("/cities", response_model=List[City])
async def get_cities():
    cities = await db.cities.find().to_list(1000)
    if not cities:
        # Seed initial cities
        initial_cities = [
            {"id": str(uuid.uuid4()), "name": "Istanbul", "country": "Türkiye", "coordinates": {"lat": 41.0082, "lng": 28.9784}},
            {"id": str(uuid.uuid4()), "name": "Ankara", "country": "Türkiye", "coordinates": {"lat": 39.9334, "lng": 32.8597}},
            {"id": str(uuid.uuid4()), "name": "İzmir", "country": "Türkiye", "coordinates": {"lat": 38.4237, "lng": 27.1428}},
            {"id": str(uuid.uuid4()), "name": "Antalya", "country": "Türkiye", "coordinates": {"lat": 36.8969, "lng": 30.7133}},
            {"id": str(uuid.uuid4()), "name": "Bursa", "country": "Türkiye", "coordinates": {"lat": 40.1826, "lng": 29.0665}},
            {"id": str(uuid.uuid4()), "name": "Adana", "country": "Türkiye", "coordinates": {"lat": 37.0000, "lng": 35.3213}},
            {"id": str(uuid.uuid4()), "name": "Konya", "country": "Türkiye", "coordinates": {"lat": 37.8667, "lng": 32.4833}},
            {"id": str(uuid.uuid4()), "name": "Gaziantep", "country": "Türkiye", "coordinates": {"lat": 37.0662, "lng": 37.3833}},
        ]
        await db.cities.insert_many(initial_cities)
        cities = initial_cities
    
    return [City(**city) for city in cities]

# ===== COMPANIES ENDPOINTS =====

@api_router.get("/companies", response_model=List[Company])
async def get_companies():
    companies = await db.companies.find().to_list(1000)
    if not companies:
        # Seed companies
        initial_companies = [
            {"id": str(uuid.uuid4()), "name": "Metro Turizm", "rating": 4.5, "vehicle_types": ["otobüs"]},
            {"id": str(uuid.uuid4()), "name": "Pamukkale Turizm", "rating": 4.3, "vehicle_types": ["otobüs"]},
            {"id": str(uuid.uuid4()), "name": "Kamil Koç", "rating": 4.2, "vehicle_types": ["otobüs"]},
            {"id": str(uuid.uuid4()), "name": "Ulusoy", "rating": 4.4, "vehicle_types": ["otobüs"]},
            {"id": str(uuid.uuid4()), "name": "Has Turizm", "rating": 4.0, "vehicle_types": ["otobüs", "minibüs"]},
        ]
        await db.companies.insert_many(initial_companies)
        companies = initial_companies
    
    return [Company(**company) for company in companies]

# ===== TRIPS ENDPOINTS =====

@api_router.post("/trips/search", response_model=List[Trip])
async def search_trips(search: SearchTrips):
    # Parse date
    search_date = datetime.strptime(search.date, "%Y-%m-%d")
    next_day = search_date + timedelta(days=1)
    
    # Build query
    query = {
        "from_city": search.from_city,
        "to_city": search.to_city,
        "departure_time": {
            "$gte": search_date,
            "$lt": next_day
        }
    }
    
    if search.vehicle_type:
        query["vehicle_type"] = search.vehicle_type
    
    trips = await db.trips.find(query).to_list(1000)
    
    # If no trips, seed some mock data
    if not trips:
        companies = await db.companies.find().to_list(10)
        if companies:
            mock_trips = []
            for i, company in enumerate(companies[:5]):
                trip_time = search_date.replace(hour=8+i*2, minute=0)
                arrival_time = trip_time + timedelta(hours=6, minutes=30)
                trip = {
                    "id": str(uuid.uuid4()),
                    "company_id": company["id"],
                    "company_name": company["name"],
                    "from_city": search.from_city,
                    "to_city": search.to_city,
                    "departure_time": trip_time,
                    "arrival_time": arrival_time,
                    "duration_minutes": 390,
                    "price": 350.0 + (i * 50),
                    "vehicle_type": "otobüs",
                    "available_seats": 45 - (i * 5),
                    "total_seats": 45,
                    "amenities": ["WiFi", "Klima", "İkram"],
                    "seat_layout": "2+2"
                }
                mock_trips.append(trip)
            
            await db.trips.insert_many(mock_trips)
            trips = mock_trips
    
    return [Trip(**trip) for trip in trips]

@api_router.get("/trips/{trip_id}/seats")
async def get_trip_seats(trip_id: str):
    # Check if seat map exists
    seat_map = await db.seat_maps.find_one({"trip_id": trip_id})
    
    if not seat_map:
        # Generate seat map for 2+2 layout (45 seats)
        seats = []
        for i in range(1, 46):
            row = (i - 1) // 4
            col = (i - 1) % 4
            seats.append({
                "number": i,
                "status": "available",  # available, selected, occupied
                "gender": None,
                "row": row,
                "col": col
            })
        
        seat_map = {
            "trip_id": trip_id,
            "seats": seats
        }
        await db.seat_maps.insert_one(seat_map)
    
    # Remove MongoDB ObjectId to avoid serialization issues
    if seat_map and "_id" in seat_map:
        seat_map.pop("_id")
    
    return seat_map

# ===== BOOKING ENDPOINTS =====

@api_router.post("/bookings", response_model=Booking)
async def create_booking(
    booking_data: BookingCreate,
    current_user: Dict = Depends(get_current_user)
):
    # Verify seats are available
    seat_map = await db.seat_maps.find_one({"trip_id": booking_data.trip_id})
    
    for seat_num in booking_data.seat_numbers:
        seat = next((s for s in seat_map["seats"] if s["number"] == seat_num), None)
        if not seat or seat["status"] != "available":
            raise HTTPException(status_code=400, detail=f"Seat {seat_num} is not available")
    
    # Create booking
    booking = Booking(**booking_data.dict())
    await db.bookings.insert_one(booking.dict())
    
    # Update seat status
    for seat_num in booking_data.seat_numbers:
        await db.seat_maps.update_one(
            {"trip_id": booking_data.trip_id, "seats.number": seat_num},
            {"$set": {"seats.$.status": "occupied"}}
        )
    
    return booking

@api_router.get("/bookings/my", response_model=List[Booking])
async def get_my_bookings(current_user: Dict = Depends(get_current_user)):
    bookings = await db.bookings.find({"user_id": current_user["id"]}).to_list(1000)
    return [Booking(**booking) for booking in bookings]

@api_router.get("/bookings/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str, current_user: Dict = Depends(get_current_user)):
    booking = await db.bookings.find_one({"id": booking_id, "user_id": current_user["id"]})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return Booking(**booking)

# ===== AI TRAVEL ASSISTANT =====

@api_router.post("/ai/travel-assistant")
async def ai_travel_assistant(request: AITravelRequest):
    try:
        session_id = request.user_id or "anonymous"
        
        # Create AI chat instance
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message="""Sen Türkiye'nin en iyi seyahat asistanısın. 
            Kullanıcılara otobüs ve minibüs seyahatleri hakkında bilgi veriyorsun.
            Şehirler arası rotalar, fiyatlar, süre ve seyahat ipuçları konusunda yardımcı oluyorsun.
            Her zaman Türkçe konuşuyorsun ve dostça bir üslup kullanıyorsun.
            Kullanıcıya en iyi seyahat deneyimini sunmak için tavsiyelerde bulunuyorsun."""
        ).with_model("openai", "gpt-4o")
        
        # Send message
        user_message = UserMessage(text=request.message)
        response = await chat.send_message(user_message)
        
        return {"response": response, "session_id": session_id}
    
    except Exception as e:
        logger.error(f"AI Assistant Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI Assistant error: {str(e)}")

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
