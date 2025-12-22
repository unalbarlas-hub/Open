from fastapi import APIRouter, HTTPException, status, Header
from auth import hash_password, verify_password, create_access_token, create_refresh_token
from datetime import datetime
import uuid
import jwt
import os

router = APIRouter(prefix="/api/super-admin", tags=["Super Admin"])

db = None

def set_db(database):
    global db
    db = database

def get_admin_id_from_token(authorization: str):
    """Extract super admin ID from authorization header"""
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

@router.post("/login")
async def super_admin_login(email: str, password: str):
    """Login as super admin"""
    admin = await db.super_admins.find_one({"email": email})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(password, admin["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token({"sub": admin["id"], "role": "super_admin"})
    refresh_token = create_refresh_token({"sub": admin["id"]})
    
    return {
        "admin": {
            "id": admin["id"],
            "email": admin["email"],
            "name": admin["name"],
            "role": "super_admin"
        },
        "access_token": access_token,
        "refresh_token": refresh_token
    }

@router.get("/me")
async def get_current_admin(authorization: str = Header(...)):
    """Get current super admin info"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.super_admins.find_one({"id": admin_id}, {"_id": 0, "hashed_password": 0})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    return admin

# ==================== COURIER REGISTRATION MANAGEMENT ====================

@router.get("/courier-registrations")
async def get_courier_registrations(authorization: str = Header(...), status_filter: str = "pending"):
    """Get all courier registrations"""
    get_admin_id_from_token(authorization)  # Verify token
    
    query = {}
    if status_filter and status_filter != "all":
        query["approval_status"] = status_filter
    
    couriers = await db.couriers.find(query, {"_id": 0, "hashed_password": 0}).sort("created_at", -1).to_list(100)
    return couriers

@router.post("/courier-registrations/{courier_id}/approve")
async def approve_courier(courier_id: str, authorization: str = Header(...)):
    """Approve a courier registration"""
    get_admin_id_from_token(authorization)
    
    courier = await db.couriers.find_one({"id": courier_id})
    if not courier:
        raise HTTPException(status_code=404, detail="Courier not found")
    
    await db.couriers.update_one(
        {"id": courier_id},
        {"$set": {
            "is_approved": True,
            "is_verified": True,
            "approval_status": "approved",
            "approved_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    return {"message": "Courier approved successfully", "courier_id": courier_id}

@router.post("/courier-registrations/{courier_id}/reject")
async def reject_courier(courier_id: str, reason: str = "", authorization: str = Header(...)):
    """Reject a courier registration"""
    get_admin_id_from_token(authorization)
    
    courier = await db.couriers.find_one({"id": courier_id})
    if not courier:
        raise HTTPException(status_code=404, detail="Courier not found")
    
    await db.couriers.update_one(
        {"id": courier_id},
        {"$set": {
            "is_approved": False,
            "approval_status": "rejected",
            "rejection_reason": reason,
            "rejected_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    return {"message": "Courier rejected", "courier_id": courier_id}

# ==================== RESTAURANT REGISTRATION MANAGEMENT ====================

@router.get("/restaurant-registrations")
async def get_restaurant_registrations(authorization: str = Header(...), status_filter: str = "pending"):
    """Get all restaurant registrations"""
    get_admin_id_from_token(authorization)
    
    query = {}
    if status_filter and status_filter != "all":
        query["approval_status"] = status_filter
    
    restaurants = await db.restaurants.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    # Enrich with admin info
    enriched = []
    for r in restaurants:
        admin = await db.restaurant_admins.find_one({"restaurant_id": r["id"]}, {"_id": 0, "hashed_password": 0})
        r["admin"] = admin
        enriched.append(r)
    
    return enriched

@router.post("/restaurant-registrations/{restaurant_id}/approve")
async def approve_restaurant(restaurant_id: str, authorization: str = Header(...)):
    """Approve a restaurant registration"""
    get_admin_id_from_token(authorization)
    
    restaurant = await db.restaurants.find_one({"id": restaurant_id})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    # Activate restaurant
    await db.restaurants.update_one(
        {"id": restaurant_id},
        {"$set": {
            "is_active": True,
            "is_approved": True,
            "approval_status": "approved",
            "approved_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    # Activate restaurant admin
    await db.restaurant_admins.update_one(
        {"restaurant_id": restaurant_id},
        {"$set": {
            "is_active": True,
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    return {"message": "Restaurant approved successfully", "restaurant_id": restaurant_id}

@router.post("/restaurant-registrations/{restaurant_id}/reject")
async def reject_restaurant(restaurant_id: str, reason: str = "", authorization: str = Header(...)):
    """Reject a restaurant registration"""
    get_admin_id_from_token(authorization)
    
    restaurant = await db.restaurants.find_one({"id": restaurant_id})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    await db.restaurants.update_one(
        {"id": restaurant_id},
        {"$set": {
            "is_active": False,
            "is_approved": False,
            "approval_status": "rejected",
            "rejection_reason": reason,
            "rejected_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    return {"message": "Restaurant rejected", "restaurant_id": restaurant_id}

# ==================== DASHBOARD STATS ====================

@router.get("/stats")
async def get_dashboard_stats(authorization: str = Header(...)):
    """Get dashboard statistics"""
    get_admin_id_from_token(authorization)
    
    # Count pending registrations
    pending_couriers = await db.couriers.count_documents({"approval_status": "pending"})
    pending_restaurants = await db.restaurants.count_documents({"approval_status": "pending"})
    
    # Count approved
    approved_couriers = await db.couriers.count_documents({"is_approved": True})
    approved_restaurants = await db.restaurants.count_documents({"is_approved": True})
    
    # Total orders and revenue
    total_orders = await db.orders.count_documents({})
    
    # Calculate total revenue
    orders = await db.orders.find({"status": "delivered"}, {"_id": 0, "total": 1}).to_list(10000)
    total_revenue = sum(o.get("total", 0) for o in orders)
    
    # Active users
    total_users = await db.users.count_documents({})
    
    return {
        "pending_couriers": pending_couriers,
        "pending_restaurants": pending_restaurants,
        "approved_couriers": approved_couriers,
        "approved_restaurants": approved_restaurants,
        "total_orders": total_orders,
        "total_revenue": round(total_revenue, 2),
        "total_users": total_users
    }

# ==================== ORDER MANAGEMENT ====================

@router.get("/orders")
async def get_all_orders(authorization: str = Header(...), limit: int = 50):
    """Get all orders for super admin"""
    get_admin_id_from_token(authorization)
    
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    
    enriched = []
    for order in orders:
        restaurant = await db.restaurants.find_one({"id": order.get("restaurant_id")}, {"_id": 0, "name": 1})
        user = await db.users.find_one({"id": order.get("user_id")}, {"_id": 0, "name": 1, "email": 1})
        courier = None
        if order.get("courier_id"):
            courier = await db.couriers.find_one({"id": order["courier_id"]}, {"_id": 0, "name": 1})
        
        order["restaurant_name"] = restaurant.get("name") if restaurant else "Unknown"
        order["user_name"] = user.get("name") if user else "Unknown"
        order["user_email"] = user.get("email") if user else ""
        order["courier_name"] = courier.get("name") if courier else None
        enriched.append(order)
    
    return enriched
