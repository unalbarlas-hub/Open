from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional, List
import os
from dotenv import load_dotenv
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

load_dotenv()

app = FastAPI(title="Atlas Yazılım API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB
MONGO_URL = os.getenv("MONGO_URL")
DB_NAME = os.getenv("DB_NAME", "atlas_yazilim")
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("SECRET_KEY", "atlas-yazilim-secret-key-2025")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days
security = HTTPBearer()

# Email (placeholder for later)
SENDGRID_API_KEY = os.getenv("SENDGRID_API_KEY")
EMAIL_FROM = os.getenv("EMAIL_FROM", "noreply@atlasyazilim.com.tr")
EMAIL_TO = os.getenv("EMAIL_TO", "iletisim@atlasyazilim.com.tr")

# --- Models ---

class AdminUser(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "admin"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class ContactForm(BaseModel):
    name: str
    company: str = ""
    email: EmailStr
    phone: str = ""
    topic: str
    message: str
    consent: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    handled: bool = False

class Solution(BaseModel):
    slug: str
    title_tr: str
    title_en: str
    description_tr: str
    description_en: str
    features_tr: List[str] = []
    features_en: List[str] = []
    benefits_tr: List[str] = []
    benefits_en: List[str] = []
    sectors_tr: List[str] = []
    sectors_en: List[str] = []
    icon: str = "Cpu"
    order: int = 0
    published: bool = True

class Sector(BaseModel):
    slug: str
    title_tr: str
    title_en: str
    description_tr: str
    description_en: str
    problems_tr: List[str] = []
    problems_en: List[str] = []
    solutions_tr: List[str] = []
    solutions_en: List[str] = []
    icon: str = "Bus"
    order: int = 0
    published: bool = True

class Reference(BaseModel):
    name: str
    logo_url: str = ""
    website: str = ""
    order: int = 0
    published: bool = True

class Career(BaseModel):
    title_tr: str
    title_en: str
    description_tr: str
    description_en: str
    department: str
    employment_type: str = "full-time"
    location: str = "Istanbul Teknopark"
    apply_email: str = "kariyer@atlasyazilim.com.tr"
    published: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

class SiteSetting(BaseModel):
    key: str
    value_tr: str = ""
    value_en: str = ""
    category: str = "general"

# --- Helper Functions ---

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid authentication")
        return email
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication")

def serialize_doc(doc):
    if doc is None:
        return None
    if "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    if "created_at" in doc and isinstance(doc["created_at"], datetime):
        doc["created_at"] = doc["created_at"].isoformat()
    return doc

async def send_email(to: str, subject: str, html_content: str):
    """Send email via SendGrid (placeholder if API key not set)"""
    if not SENDGRID_API_KEY:
        print(f"[EMAIL PLACEHOLDER] To: {to}, Subject: {subject}")
        return True
    
    try:
        message = Mail(
            from_email=EMAIL_FROM,
            to_emails=to,
            subject=subject,
            html_content=html_content
        )
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        response = sg.send(message)
        return response.status_code == 202
    except Exception as e:
        print(f"Email send error: {e}")
        return False

# --- Startup: Create Default Admin ---

@app.on_event("startup")
async def startup_event():
    # Create default admin if not exists
    admin_count = await db.admin_users.count_documents({})
    if admin_count == 0:
        default_admin = {
            "email": "admin@atlasyazilim.com.tr",
            "password": get_password_hash("Atlas2025!"),
            "name": "Admin",
            "role": "admin",
            "created_at": datetime.utcnow()
        }
        await db.admin_users.insert_one(default_admin)
        print("Default admin created: admin@atlasyazilim.com.tr / Atlas2025!")

# --- Public Endpoints ---

@app.get("/api/healthz")
async def health_check():
    return {"status": "healthy", "service": "atlas-yazilim-api"}

@app.post("/api/contact")
async def submit_contact(form: ContactForm):
    # Insert into database
    result = await db.contacts.insert_one(form.dict())
    
    # Send email notification
    html_content = f"""
    <html>
        <body style="font-family: Arial, sans-serif;">
            <h2>Yeni İletişim Formu</h2>
            <p><strong>Ad Soyad:</strong> {form.name}</p>
            <p><strong>Şirket:</strong> {form.company}</p>
            <p><strong>E-posta:</strong> {form.email}</p>
            <p><strong>Telefon:</strong> {form.phone}</p>
            <p><strong>Konu:</strong> {form.topic}</p>
            <p><strong>Mesaj:</strong></p>
            <p>{form.message}</p>
        </body>
    </html>
    """
    
    await send_email(EMAIL_TO, f"İletişim Formu: {form.topic}", html_content)
    
    return {"status": "success", "message": "Form submitted successfully", "id": str(result.inserted_id)}

@app.get("/api/solutions")
async def get_solutions(lang: str = "tr", published: bool = True):
    query = {"published": published} if published else {}
    solutions = await db.solutions.find(query).sort("order", 1).to_list(100)
    return [serialize_doc(s) for s in solutions]

@app.get("/api/solutions/{slug}")
async def get_solution(slug: str):
    solution = await db.solutions.find_one({"slug": slug})
    if not solution:
        raise HTTPException(status_code=404, detail="Solution not found")
    return serialize_doc(solution)

@app.get("/api/sectors")
async def get_sectors(lang: str = "tr", published: bool = True):
    query = {"published": published} if published else {}
    sectors = await db.sectors.find(query).sort("order", 1).to_list(100)
    return [serialize_doc(s) for s in sectors]

@app.get("/api/sectors/{slug}")
async def get_sector(slug: str):
    sector = await db.sectors.find_one({"slug": slug})
    if not sector:
        raise HTTPException(status_code=404, detail="Sector not found")
    return serialize_doc(sector)

@app.get("/api/references")
async def get_references(published: bool = True):
    query = {"published": published} if published else {}
    references = await db.references.find(query).sort("order", 1).to_list(100)
    return [serialize_doc(r) for r in references]

@app.get("/api/careers")
async def get_careers(lang: str = "tr", published: bool = True):
    query = {"published": published} if published else {}
    careers = await db.careers.find(query).sort("created_at", -1).to_list(100)
    return [serialize_doc(c) for c in careers]

@app.get("/api/careers/{id}")
async def get_career(id: str):
    from bson import ObjectId
    try:
        career = await db.careers.find_one({"_id": ObjectId(id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid ID")
    if not career:
        raise HTTPException(status_code=404, detail="Career not found")
    return serialize_doc(career)

@app.get("/api/settings")
async def get_settings(category: Optional[str] = None):
    query = {"category": category} if category else {}
    settings = await db.settings.find(query).to_list(100)
    return [serialize_doc(s) for s in settings]

# --- Auth Endpoints ---

@app.post("/api/auth/login")
async def login(credentials: AdminLogin):
    user = await db.admin_users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(data={"sub": user["email"]})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "email": user["email"],
            "name": user["name"],
            "role": user["role"]
        }
    }

@app.get("/api/auth/me")
async def get_me(current_user: str = Depends(get_current_user)):
    user = await db.admin_users.find_one({"email": current_user})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "email": user["email"],
        "name": user["name"],
        "role": user["role"]
    }

# --- Admin CRUD Endpoints ---

@app.get("/api/admin/contacts")
async def admin_get_contacts(current_user: str = Depends(get_current_user)):
    contacts = await db.contacts.find().sort("created_at", -1).to_list(1000)
    return [serialize_doc(c) for c in contacts]

@app.patch("/api/admin/contacts/{id}")
async def admin_update_contact(id: str, handled: bool, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.contacts.update_one(
            {"_id": ObjectId(id)},
            {"$set": {"handled": handled}}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Contact not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Solutions CRUD

@app.post("/api/admin/solutions")
async def admin_create_solution(solution: Solution, current_user: str = Depends(get_current_user)):
    result = await db.solutions.insert_one(solution.dict())
    return {"status": "success", "id": str(result.inserted_id)}

@app.put("/api/admin/solutions/{id}")
async def admin_update_solution(id: str, solution: Solution, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.solutions.update_one(
            {"_id": ObjectId(id)},
            {"$set": solution.dict()}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Solution not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/admin/solutions/{id}")
async def admin_delete_solution(id: str, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.solutions.delete_one({"_id": ObjectId(id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Solution not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Sectors CRUD

@app.post("/api/admin/sectors")
async def admin_create_sector(sector: Sector, current_user: str = Depends(get_current_user)):
    result = await db.sectors.insert_one(sector.dict())
    return {"status": "success", "id": str(result.inserted_id)}

@app.put("/api/admin/sectors/{id}")
async def admin_update_sector(id: str, sector: Sector, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.sectors.update_one(
            {"_id": ObjectId(id)},
            {"$set": sector.dict()}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Sector not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/admin/sectors/{id}")
async def admin_delete_sector(id: str, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.sectors.delete_one({"_id": ObjectId(id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Sector not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# References CRUD

@app.post("/api/admin/references")
async def admin_create_reference(reference: Reference, current_user: str = Depends(get_current_user)):
    result = await db.references.insert_one(reference.dict())
    return {"status": "success", "id": str(result.inserted_id)}

@app.put("/api/admin/references/{id}")
async def admin_update_reference(id: str, reference: Reference, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.references.update_one(
            {"_id": ObjectId(id)},
            {"$set": reference.dict()}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Reference not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/admin/references/{id}")
async def admin_delete_reference(id: str, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.references.delete_one({"_id": ObjectId(id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Reference not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Careers CRUD

@app.post("/api/admin/careers")
async def admin_create_career(career: Career, current_user: str = Depends(get_current_user)):
    result = await db.careers.insert_one(career.dict())
    return {"status": "success", "id": str(result.inserted_id)}

@app.put("/api/admin/careers/{id}")
async def admin_update_career(id: str, career: Career, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.careers.update_one(
            {"_id": ObjectId(id)},
            {"$set": career.dict()}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Career not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/admin/careers/{id}")
async def admin_delete_career(id: str, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.careers.delete_one({"_id": ObjectId(id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Career not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Settings CRUD

@app.post("/api/admin/settings")
async def admin_create_setting(setting: SiteSetting, current_user: str = Depends(get_current_user)):
    result = await db.settings.insert_one(setting.dict())
    return {"status": "success", "id": str(result.inserted_id)}

@app.put("/api/admin/settings/{id}")
async def admin_update_setting(id: str, setting: SiteSetting, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.settings.update_one(
            {"_id": ObjectId(id)},
            {"$set": setting.dict()}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Setting not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/admin/settings/{id}")
async def admin_delete_setting(id: str, current_user: str = Depends(get_current_user)):
    from bson import ObjectId
    try:
        result = await db.settings.delete_one({"_id": ObjectId(id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Setting not found")
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
