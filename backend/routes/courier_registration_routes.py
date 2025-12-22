from fastapi import APIRouter, HTTPException, status
from models import CourierRegistration, Courier
from auth import hash_password, create_access_token, create_refresh_token
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/courier", tags=["Courier Registration"])

db = None

def set_db(database):
    global db
    db = database

@router.post("/register")
async def register_courier(registration: CourierRegistration):
    """Register a new courier - requires admin approval"""
    # Check if email exists
    existing = await db.couriers.find_one({"email": registration.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    courier_id = str(uuid.uuid4())
    courier_doc = {
        "id": courier_id,
        "email": registration.email,
        "hashed_password": hash_password(registration.password),
        "name": registration.name,
        "phone": registration.phone,
        "vehicle_type": registration.vehicle_type,
        "vehicle_plate": registration.vehicle_plate,
        "id_number": registration.id_number,
        "address": registration.address,
        "status": "offline",
        "is_approved": False,  # Requires admin approval
        "is_verified": False,
        "approval_status": "pending",  # pending, approved, rejected
        "current_latitude": 41.6168,
        "current_longitude": 41.6367,
        "total_deliveries": 0,
        "total_earnings": 0.0,
        "rating": 5.0,
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }
    
    await db.couriers.insert_one(courier_doc)
    
    return {
        "message": "Registration submitted successfully. Please wait for admin approval.",
        "courier_id": courier_id,
        "status": "pending"
    }

@router.get("/registration-status/{email}")
async def check_registration_status(email: str):
    """Check courier registration status"""
    courier = await db.couriers.find_one({"email": email}, {"_id": 0})
    if not courier:
        raise HTTPException(status_code=404, detail="Registration not found")
    
    return {
        "email": courier["email"],
        "name": courier["name"],
        "approval_status": courier.get("approval_status", "pending"),
        "is_approved": courier.get("is_approved", False)
    }
