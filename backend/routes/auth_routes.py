from fastapi import APIRouter, HTTPException, status, Depends
from models import UserCreate, UserLogin, GoogleAuthRequest, User, AuthResponse
from auth import (
    hash_password, verify_password, 
    create_access_token, create_refresh_token,
    verify_google_token, get_current_user_id
)
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

# This will be set from server.py
db = None

def set_db(database):
    global db
    db = database

@router.post("/register", response_model=AuthResponse)
async def register(user_data: UserCreate):
    """Register with email and password"""
    # Check if email exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password_hash": hash_password(user_data.password),
        "name": user_data.name,
        "phone": user_data.phone,
        "google_id": None,
        "avatar_url": None,
        "preferred_language": "en",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    await db.users.insert_one(user_doc)
    
    # Create tokens
    access_token = create_access_token({"sub": user_id})
    refresh_token = create_refresh_token({"sub": user_id})
    
    user = User(
        id=user_id,
        email=user_data.email,
        name=user_data.name,
        phone=user_data.phone
    )
    
    return AuthResponse(
        user=user,
        access_token=access_token,
        refresh_token=refresh_token
    )

@router.post("/login", response_model=AuthResponse)
async def login(credentials: UserLogin):
    """Login with email and password"""
    user_doc = await db.users.find_one({"email": credentials.email})
    
    if not user_doc or not user_doc.get("password_hash"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not verify_password(credentials.password, user_doc["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Create tokens
    access_token = create_access_token({"sub": user_doc["id"]})
    refresh_token = create_refresh_token({"sub": user_doc["id"]})
    
    user = User(
        id=user_doc["id"],
        email=user_doc["email"],
        name=user_doc["name"],
        phone=user_doc.get("phone"),
        avatar_url=user_doc.get("avatar_url"),
        preferred_language=user_doc.get("preferred_language", "en")
    )
    
    return AuthResponse(
        user=user,
        access_token=access_token,
        refresh_token=refresh_token
    )

@router.post("/google", response_model=AuthResponse)
async def google_auth(request: GoogleAuthRequest):
    """Login/Register with Google OAuth"""
    # Verify Google token
    google_info = verify_google_token(request.token)
    
    # Check if user exists by google_id or email
    user_doc = await db.users.find_one({
        "$or": [
            {"google_id": google_info["google_id"]},
            {"email": google_info["email"]}
        ]
    })
    
    if user_doc:
        # Update Google info if needed
        if not user_doc.get("google_id"):
            await db.users.update_one(
                {"_id": user_doc["_id"]},
                {"$set": {
                    "google_id": google_info["google_id"],
                    "avatar_url": google_info["avatar_url"],
                    "updated_at": datetime.utcnow()
                }}
            )
        user_id = user_doc["id"]
        name = user_doc["name"]
    else:
        # Create new user
        user_id = str(uuid.uuid4())
        user_doc = {
            "id": user_id,
            "email": google_info["email"],
            "password_hash": None,
            "name": google_info["name"],
            "phone": None,
            "google_id": google_info["google_id"],
            "avatar_url": google_info["avatar_url"],
            "preferred_language": "en",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        await db.users.insert_one(user_doc)
        name = google_info["name"]
    
    # Create tokens
    access_token = create_access_token({"sub": user_id})
    refresh_token = create_refresh_token({"sub": user_id})
    
    user = User(
        id=user_id,
        email=google_info["email"],
        name=name,
        google_id=google_info["google_id"],
        avatar_url=google_info["avatar_url"]
    )
    
    return AuthResponse(
        user=user,
        access_token=access_token,
        refresh_token=refresh_token
    )

@router.get("/me", response_model=User)
async def get_current_user(user_id: str = Depends(get_current_user_id)):
    """Get current authenticated user"""
    user_doc = await db.users.find_one({"id": user_id})
    
    if not user_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return User(
        id=user_doc["id"],
        email=user_doc["email"],
        name=user_doc["name"],
        phone=user_doc.get("phone"),
        google_id=user_doc.get("google_id"),
        avatar_url=user_doc.get("avatar_url"),
        preferred_language=user_doc.get("preferred_language", "en")
    )
