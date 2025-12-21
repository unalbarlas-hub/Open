from fastapi import APIRouter, HTTPException, Depends, Query
from models import Vehicle, VehicleRental, VehicleRentalCreate, VehicleType, RentalDuration, PaymentMethod, PaymentStatus
from auth import get_current_user_id
from datetime import datetime, timedelta
from typing import List, Optional
import uuid

router = APIRouter(prefix="/api/vehicles", tags=["Vehicles"])

db = None

def set_db(database):
    global db
    db = database

@router.get("", response_model=List[Vehicle])
async def get_vehicles(
    type: Optional[VehicleType] = Query(None),
    search: Optional[str] = Query(None),
    transmission: Optional[str] = Query(None),
    min_seats: Optional[int] = Query(None)
):
    """Get all available vehicles with filters"""
    query = {"is_available": True}
    
    if type:
        query["type"] = type.value
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"brand": {"$regex": search, "$options": "i"}},
            {"model": {"$regex": search, "$options": "i"}}
        ]
    
    if transmission:
        query["transmission"] = transmission
    
    if min_seats:
        query["seats"] = {"$gte": min_seats}
    
    vehicles = await db.vehicles.find(query, {"_id": 0}).to_list(100)
    return vehicles

@router.get("/{vehicle_id}", response_model=Vehicle)
async def get_vehicle(vehicle_id: str):
    """Get a specific vehicle"""
    vehicle = await db.vehicles.find_one({"id": vehicle_id}, {"_id": 0})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle

@router.post("/rentals", response_model=VehicleRental)
async def create_rental(rental_data: VehicleRentalCreate, user_id: str = Depends(get_current_user_id)):
    """Create a vehicle rental"""
    # Get vehicle
    vehicle = await db.vehicles.find_one({"id": rental_data.vehicle_id}, {"_id": 0})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    if not vehicle.get("is_available", True):
        raise HTTPException(status_code=400, detail="Vehicle is not available")
    
    # Get address
    address = await db.addresses.find_one({"id": rental_data.address_id, "user_id": user_id}, {"_id": 0})
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    
    # Calculate price and end date
    if rental_data.duration_type == RentalDuration.HOURLY:
        total_price = vehicle["hourly_rate"] * rental_data.duration_value
        end_date = rental_data.start_date + timedelta(hours=rental_data.duration_value)
    else:
        total_price = vehicle["daily_rate"] * rental_data.duration_value
        end_date = rental_data.start_date + timedelta(days=rental_data.duration_value)
    
    # Determine payment status
    if rental_data.payment_method == PaymentMethod.CASH:
        payment_status = PaymentStatus.PENDING
    elif rental_data.stripe_payment_intent_id:
        payment_status = PaymentStatus.PAID
    else:
        payment_status = PaymentStatus.PENDING
    
    # Create rental
    rental_id = str(uuid.uuid4())
    rental_doc = {
        "id": rental_id,
        "user_id": user_id,
        "vehicle_id": rental_data.vehicle_id,
        "address_id": rental_data.address_id,
        "duration_type": rental_data.duration_type.value,
        "duration_value": rental_data.duration_value,
        "start_date": rental_data.start_date.isoformat(),
        "end_date": end_date.isoformat(),
        "total_price": round(total_price, 2),
        "payment_method": rental_data.payment_method.value,
        "payment_status": payment_status.value,
        "stripe_payment_intent_id": rental_data.stripe_payment_intent_id,
        "status": "pending",
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db.vehicle_rentals.insert_one(rental_doc)
    
    # Mark vehicle as unavailable temporarily
    await db.vehicles.update_one(
        {"id": rental_data.vehicle_id},
        {"$set": {"is_available": False}}
    )
    
    rental_doc["vehicle"] = vehicle
    rental_doc["address"] = address
    
    return rental_doc

@router.get("/rentals/my", response_model=List[VehicleRental])
async def get_my_rentals(user_id: str = Depends(get_current_user_id)):
    """Get all rentals for current user"""
    rentals = await db.vehicle_rentals.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    enriched_rentals = []
    for rental in rentals:
        vehicle = await db.vehicles.find_one({"id": rental["vehicle_id"]}, {"_id": 0})
        address = await db.addresses.find_one({"id": rental["address_id"]}, {"_id": 0})
        rental["vehicle"] = vehicle
        rental["address"] = address
        enriched_rentals.append(rental)
    
    return enriched_rentals

@router.get("/rentals/{rental_id}", response_model=VehicleRental)
async def get_rental(rental_id: str, user_id: str = Depends(get_current_user_id)):
    """Get a specific rental"""
    rental = await db.vehicle_rentals.find_one({"id": rental_id, "user_id": user_id}, {"_id": 0})
    if not rental:
        raise HTTPException(status_code=404, detail="Rental not found")
    
    vehicle = await db.vehicles.find_one({"id": rental["vehicle_id"]}, {"_id": 0})
    address = await db.addresses.find_one({"id": rental["address_id"]}, {"_id": 0})
    rental["vehicle"] = vehicle
    rental["address"] = address
    
    return rental

@router.put("/rentals/{rental_id}/status")
async def update_rental_status(rental_id: str, status: str, user_id: str = Depends(get_current_user_id)):
    """Update rental status"""
    rental = await db.vehicle_rentals.find_one({"id": rental_id, "user_id": user_id})
    if not rental:
        raise HTTPException(status_code=404, detail="Rental not found")
    
    valid_statuses = ["pending", "confirmed", "active", "completed", "cancelled"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    update_data = {"status": status}
    
    # If completed or cancelled, make vehicle available again
    if status in ["completed", "cancelled"]:
        await db.vehicles.update_one(
            {"id": rental["vehicle_id"]},
            {"$set": {"is_available": True}}
        )
        if status == "completed" and rental["payment_method"] == "cash":
            update_data["payment_status"] = PaymentStatus.PAID.value
    
    await db.vehicle_rentals.update_one({"id": rental_id}, {"$set": update_data})
    
    return {"message": f"Rental status updated to {status}"}
