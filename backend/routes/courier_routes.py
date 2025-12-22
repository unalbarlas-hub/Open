from fastapi import APIRouter, HTTPException, Depends
from models import (
    Courier, CourierCreate, CourierAuthResponse, CourierStatus, 
    CourierLocationUpdate, OrderStatus
)
from auth import hash_password, verify_password, create_access_token, create_refresh_token
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/courier", tags=["Courier"])

db = None

def set_db(database):
    global db
    db = database

async def get_current_courier(token: str = Depends(lambda: None)):
    """Get current courier from token - simplified for demo"""
    from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
    from fastapi import Security
    import jwt
    import os
    
    security = HTTPBearer()
    
    async def get_courier_id(credentials: HTTPAuthorizationCredentials = Security(security)):
        try:
            payload = jwt.decode(
                credentials.credentials,
                os.environ.get('JWT_SECRET', 'motana-secret-key'),
                algorithms=["HS256"]
            )
            return payload.get("sub")
        except:
            raise HTTPException(status_code=401, detail="Invalid token")
    
    return get_courier_id

def get_courier_id_from_token(authorization: str):
    """Extract courier ID from authorization header"""
    import jwt
    import os
    
    try:
        token = authorization.replace("Bearer ", "")
        payload = jwt.decode(
            token,
            os.environ.get('JWT_SECRET', 'motana-secret-key'),
            algorithms=["HS256"]
        )
        return payload.get("sub")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

@router.post("/register", response_model=CourierAuthResponse)
async def register_courier(courier_data: CourierCreate):
    """Register a new courier"""
    existing = await db.couriers.find_one({"email": courier_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    courier_id = str(uuid.uuid4())
    hashed_pw = hash_password(courier_data.password)
    
    courier_doc = {
        "id": courier_id,
        "email": courier_data.email,
        "hashed_password": hashed_pw,
        "name": courier_data.name,
        "phone": courier_data.phone,
        "vehicle_type": courier_data.vehicle_type,
        "status": CourierStatus.OFFLINE.value,
        "current_latitude": None,
        "current_longitude": None,
        "total_deliveries": 0,
        "total_earnings": 0.0,
        "rating": 5.0,
        "is_verified": False,
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db.couriers.insert_one(courier_doc)
    
    access_token = create_access_token({"sub": courier_id})
    refresh_token = create_refresh_token({"sub": courier_id})
    
    del courier_doc["hashed_password"]
    
    return {
        "courier": courier_doc,
        "access_token": access_token,
        "refresh_token": refresh_token
    }

@router.post("/login", response_model=CourierAuthResponse)
async def login_courier(email: str, password: str):
    """Login as courier"""
    courier = await db.couriers.find_one({"email": email})
    if not courier:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(password, courier["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token({"sub": courier["id"]})
    refresh_token = create_refresh_token({"sub": courier["id"]})
    
    courier_response = {k: v for k, v in courier.items() if k not in ["_id", "hashed_password"]}
    
    return {
        "courier": courier_response,
        "access_token": access_token,
        "refresh_token": refresh_token
    }

from fastapi import Header

@router.get("/me")
async def get_current_courier_info(authorization: str = Header(...)):
    """Get current courier info"""
    courier_id = get_courier_id_from_token(authorization)
    courier = await db.couriers.find_one({"id": courier_id}, {"_id": 0, "hashed_password": 0})
    if not courier:
        raise HTTPException(status_code=404, detail="Courier not found")
    return courier

@router.put("/status")
async def update_courier_status(status: CourierStatus, authorization: str = Header(...)):
    """Update courier online/offline status"""
    courier_id = get_courier_id_from_token(authorization)
    
    await db.couriers.update_one(
        {"id": courier_id},
        {"$set": {"status": status.value}}
    )
    return {"message": f"Status updated to {status.value}"}

@router.put("/location")
async def update_courier_location(location: CourierLocationUpdate, authorization: str = Header(...)):
    """Update courier's current location"""
    courier_id = get_courier_id_from_token(authorization)
    
    await db.couriers.update_one(
        {"id": courier_id},
        {"$set": {
            "current_latitude": location.latitude,
            "current_longitude": location.longitude
        }}
    )
    
    # Also update active order's courier location
    await db.orders.update_many(
        {"courier_id": courier_id, "status": {"$in": ["on_the_way", "arriving"]}},
        {"$set": {
            "courier_latitude": location.latitude,
            "courier_longitude": location.longitude
        }}
    )
    
    return {"message": "Location updated"}

@router.get("/available-orders")
async def get_available_orders(authorization: str = Header(...)):
    """Get orders available for pickup"""
    courier_id = get_courier_id_from_token(authorization)
    
    # Get orders that are confirmed and preparing (ready for courier assignment)
    orders = await db.orders.find(
        {"status": {"$in": ["confirmed", "preparing"]}, "courier_id": None},
        {"_id": 0}
    ).to_list(50)
    
    enriched_orders = []
    for order in orders:
        restaurant = await db.restaurants.find_one({"id": order["restaurant_id"]}, {"_id": 0})
        address = await db.addresses.find_one({"id": order["address_id"]}, {"_id": 0})
        order["restaurant"] = restaurant
        order["delivery_address"] = address
        enriched_orders.append(order)
    
    return enriched_orders

@router.get("/my-orders")
async def get_courier_orders(authorization: str = Header(...)):
    """Get courier's assigned orders"""
    courier_id = get_courier_id_from_token(authorization)
    
    orders = await db.orders.find(
        {"courier_id": courier_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    
    enriched_orders = []
    for order in orders:
        restaurant = await db.restaurants.find_one({"id": order["restaurant_id"]}, {"_id": 0})
        address = await db.addresses.find_one({"id": order["address_id"]}, {"_id": 0})
        order["restaurant"] = restaurant
        order["delivery_address"] = address
        enriched_orders.append(order)
    
    return enriched_orders

@router.post("/orders/{order_id}/accept")
async def accept_order(order_id: str, authorization: str = Header(...)):
    """Accept an order for delivery"""
    courier_id = get_courier_id_from_token(authorization)
    
    order = await db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.get("courier_id"):
        raise HTTPException(status_code=400, detail="Order already assigned")
    
    # Get courier info
    courier = await db.couriers.find_one({"id": courier_id}, {"_id": 0, "hashed_password": 0})
    
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {
            "courier_id": courier_id,
            "courier_name": courier["name"],
            "courier_phone": courier["phone"],
            "status": "on_the_way",
            "picked_up_at": datetime.utcnow().isoformat()
        }}
    )
    
    # Update courier status
    await db.couriers.update_one(
        {"id": courier_id},
        {"$set": {"status": CourierStatus.BUSY.value}}
    )
    
    return {"message": "Order accepted", "order_id": order_id}

@router.post("/orders/{order_id}/picked-up")
async def mark_order_picked_up(order_id: str, authorization: str = Header(...)):
    """Mark order as picked up from restaurant"""
    courier_id = get_courier_id_from_token(authorization)
    
    order = await db.orders.find_one({"id": order_id, "courier_id": courier_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {
            "status": "on_the_way",
            "picked_up_at": datetime.utcnow().isoformat()
        }}
    )
    
    return {"message": "Order marked as picked up"}

@router.post("/orders/{order_id}/arriving")
async def mark_order_arriving(order_id: str, authorization: str = Header(...)):
    """Mark order as arriving soon"""
    courier_id = get_courier_id_from_token(authorization)
    
    order = await db.orders.find_one({"id": order_id, "courier_id": courier_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": "arriving"}}
    )
    
    return {"message": "Order marked as arriving"}

@router.post("/orders/{order_id}/delivered")
async def mark_order_delivered(order_id: str, authorization: str = Header(...)):
    """Mark order as delivered"""
    courier_id = get_courier_id_from_token(authorization)
    
    order = await db.orders.find_one({"id": order_id, "courier_id": courier_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Calculate delivery fee as earnings
    delivery_fee = order.get("delivery_fee", 3.0)
    
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {
            "status": "delivered",
            "delivered_at": datetime.utcnow().isoformat(),
            "payment_status": "paid"
        }}
    )
    
    # Update courier stats
    await db.couriers.update_one(
        {"id": courier_id},
        {
            "$inc": {"total_deliveries": 1, "total_earnings": delivery_fee},
            "$set": {"status": CourierStatus.ONLINE.value}
        }
    )
    
    return {"message": "Order delivered", "earnings": delivery_fee}

@router.get("/stats")
async def get_courier_stats(authorization: str = Header(...)):
    """Get courier statistics"""
    courier_id = get_courier_id_from_token(authorization)
    
    courier = await db.couriers.find_one({"id": courier_id}, {"_id": 0, "hashed_password": 0})
    if not courier:
        raise HTTPException(status_code=404, detail="Courier not found")
    
    # Get today's deliveries
    from datetime import date
    today = date.today().isoformat()
    
    today_orders = await db.orders.count_documents({
        "courier_id": courier_id,
        "status": "delivered",
        "delivered_at": {"$regex": f"^{today}"}
    })
    
    # Calculate today's earnings (simplified)
    today_earnings = today_orders * 3.0  # Assuming €3 per delivery
    
    return {
        "total_deliveries": courier.get("total_deliveries", 0),
        "total_earnings": courier.get("total_earnings", 0.0),
        "today_deliveries": today_orders,
        "today_earnings": today_earnings,
        "rating": courier.get("rating", 5.0),
        "status": courier.get("status", "offline")
    }
