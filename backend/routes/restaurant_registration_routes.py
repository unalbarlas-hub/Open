from fastapi import APIRouter, HTTPException, status
from models import RestaurantRegistration
from auth import hash_password
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/restaurant", tags=["Restaurant Registration"])

db = None

def set_db(database):
    global db
    db = database

@router.post("/register")
async def register_restaurant(registration: RestaurantRegistration):
    """Register a new restaurant - requires admin approval"""
    # Check if email exists
    existing_admin = await db.restaurant_admins.find_one({"email": registration.admin_email})
    if existing_admin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Admin email already registered"
        )
    
    # Create restaurant
    restaurant_id = str(uuid.uuid4())
    restaurant_doc = {
        "id": restaurant_id,
        "name": registration.restaurant_name,
        "name_ka": registration.restaurant_name_ka,
        "image": registration.image_url or "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop",
        "cuisine": {
            "en": registration.cuisine_type,
            "tr": registration.cuisine_type,
            "ka": registration.cuisine_type,
            "ru": registration.cuisine_type
        },
        "address": registration.address,
        "phone": registration.phone,
        "rating": 0,
        "review_count": 0,
        "delivery_time": "30-45",
        "delivery_fee": registration.delivery_fee or 5,
        "discount": None,
        "is_premium": False,
        "is_new": True,
        "category": registration.category or "other",
        "is_active": False,  # Inactive until approved
        "is_approved": False,
        "approval_status": "pending",
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }
    
    await db.restaurants.insert_one(restaurant_doc)
    
    # Create admin account
    admin_id = str(uuid.uuid4())
    admin_doc = {
        "id": admin_id,
        "email": registration.admin_email,
        "hashed_password": hash_password(registration.admin_password),
        "name": registration.admin_name,
        "phone": registration.phone,
        "restaurant_id": restaurant_id,
        "role": "owner",
        "is_active": False,  # Inactive until approved
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db.restaurant_admins.insert_one(admin_doc)
    
    return {
        "message": "Restaurant registration submitted successfully. Please wait for admin approval.",
        "restaurant_id": restaurant_id,
        "admin_id": admin_id,
        "status": "pending"
    }

@router.get("/registration-status/{email}")
async def check_registration_status(email: str):
    """Check restaurant registration status"""
    admin = await db.restaurant_admins.find_one({"email": email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=404, detail="Registration not found")
    
    restaurant = await db.restaurants.find_one({"id": admin["restaurant_id"]}, {"_id": 0})
    
    return {
        "email": admin["email"],
        "restaurant_name": restaurant["name"] if restaurant else "Unknown",
        "approval_status": restaurant.get("approval_status", "pending") if restaurant else "pending",
        "is_approved": restaurant.get("is_approved", False) if restaurant else False
    }
