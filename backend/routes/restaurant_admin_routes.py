from fastapi import APIRouter, HTTPException, Header
from models import (
    RestaurantAdmin, RestaurantAdminCreate, RestaurantAdminAuthResponse,
    MenuItem, OrderStatus
)
from auth import hash_password, verify_password, create_access_token, create_refresh_token
from datetime import datetime, date
import uuid

router = APIRouter(prefix="/api/restaurant-admin", tags=["Restaurant Admin"])

db = None

def set_db(database):
    global db
    db = database

def get_admin_id_from_token(authorization: str):
    """Extract admin ID from authorization header"""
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

@router.post("/register", response_model=RestaurantAdminAuthResponse)
async def register_admin(admin_data: RestaurantAdminCreate):
    """Register a new restaurant admin"""
    existing = await db.restaurant_admins.find_one({"email": admin_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Verify restaurant exists
    restaurant = await db.restaurants.find_one({"id": admin_data.restaurant_id}, {"_id": 0})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    admin_id = str(uuid.uuid4())
    hashed_pw = hash_password(admin_data.password)
    
    admin_doc = {
        "id": admin_id,
        "email": admin_data.email,
        "hashed_password": hashed_pw,
        "name": admin_data.name,
        "phone": admin_data.phone,
        "restaurant_id": admin_data.restaurant_id,
        "role": "admin",
        "is_active": True,
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db.restaurant_admins.insert_one(admin_doc)
    
    access_token = create_access_token({"sub": admin_id})
    refresh_token = create_refresh_token({"sub": admin_id})
    
    del admin_doc["hashed_password"]
    
    return {
        "admin": admin_doc,
        "restaurant": restaurant,
        "access_token": access_token,
        "refresh_token": refresh_token
    }

@router.post("/login")
async def login_admin(email: str, password: str):
    """Login as restaurant admin"""
    admin = await db.restaurant_admins.find_one({"email": email})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(password, admin["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Check if admin is active
    if not admin.get("is_active", True):
        raise HTTPException(
            status_code=403, 
            detail="Your account is pending approval. Please wait for admin approval."
        )
    
    restaurant = await db.restaurants.find_one({"id": admin["restaurant_id"]}, {"_id": 0})
    
    # Check if restaurant is approved
    if restaurant and not restaurant.get("is_approved", True) and restaurant.get("approval_status") == "pending":
        raise HTTPException(
            status_code=403, 
            detail="Your restaurant is pending approval. Please wait for admin approval."
        )
    
    access_token = create_access_token({"sub": admin["id"]})
    refresh_token = create_refresh_token({"sub": admin["id"]})
    
    admin_response = {k: v for k, v in admin.items() if k not in ["_id", "hashed_password"]}
    
    return {
        "admin": admin_response,
        "restaurant": restaurant,
        "access_token": access_token,
        "refresh_token": refresh_token
    }

@router.get("/me")
async def get_current_admin_info(authorization: str = Header(...)):
    """Get current admin info with restaurant"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id}, {"_id": 0, "hashed_password": 0})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    restaurant = await db.restaurants.find_one({"id": admin["restaurant_id"]}, {"_id": 0})
    admin["restaurant"] = restaurant
    
    return admin

@router.get("/orders")
async def get_restaurant_orders(status: str = None, authorization: str = Header(...)):
    """Get orders for the restaurant"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    query = {"restaurant_id": admin["restaurant_id"]}
    if status:
        query["status"] = status
    
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    enriched_orders = []
    for order in orders:
        address = await db.addresses.find_one({"id": order.get("address_id")}, {"_id": 0})
        user = await db.users.find_one({"id": order.get("user_id")}, {"_id": 0, "hashed_password": 0})
        
        # Enrich items
        enriched_items = []
        for item in order.get("items", []):
            menu_item = await db.menu_items.find_one({"id": item.get("menu_item_id")}, {"_id": 0})
            enriched_items.append({**item, "menu_item": menu_item})
        
        order["delivery_address"] = address
        order["customer"] = user
        order["items"] = enriched_items
        enriched_orders.append(order)
    
    return enriched_orders

@router.get("/orders/pending")
async def get_pending_orders(authorization: str = Header(...)):
    """Get pending orders that need attention"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    orders = await db.orders.find(
        {
            "restaurant_id": admin["restaurant_id"],
            "status": {"$in": ["pending", "confirmed"]}
        },
        {"_id": 0}
    ).sort("created_at", 1).to_list(50)
    
    enriched_orders = []
    for order in orders:
        address = await db.addresses.find_one({"id": order.get("address_id")}, {"_id": 0})
        
        enriched_items = []
        for item in order.get("items", []):
            menu_item = await db.menu_items.find_one({"id": item.get("menu_item_id")}, {"_id": 0})
            enriched_items.append({**item, "menu_item": menu_item})
        
        order["delivery_address"] = address
        order["items"] = enriched_items
        enriched_orders.append(order)
    
    return enriched_orders

@router.post("/orders/{order_id}/confirm")
async def confirm_order(order_id: str, authorization: str = Header(...)):
    """Confirm a pending order"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    order = await db.orders.find_one({"id": order_id, "restaurant_id": admin["restaurant_id"]})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {
            "status": "confirmed",
            "confirmed_at": datetime.utcnow().isoformat()
        }}
    )
    
    return {"message": "Order confirmed", "order_id": order_id}

@router.post("/orders/{order_id}/preparing")
async def mark_order_preparing(order_id: str, authorization: str = Header(...)):
    """Mark order as being prepared"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    await db.orders.update_one(
        {"id": order_id, "restaurant_id": admin["restaurant_id"]},
        {"$set": {
            "status": "preparing",
            "preparing_at": datetime.utcnow().isoformat()
        }}
    )
    
    return {"message": "Order marked as preparing"}

@router.post("/orders/{order_id}/ready")
async def mark_order_ready(order_id: str, authorization: str = Header(...)):
    """Mark order as ready for pickup"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    await db.orders.update_one(
        {"id": order_id, "restaurant_id": admin["restaurant_id"]},
        {"$set": {
            "status": "ready_for_pickup",
            "ready_at": datetime.utcnow().isoformat()
        }}
    )
    
    return {"message": "Order ready for pickup"}

@router.post("/orders/{order_id}/cancel")
async def cancel_order(order_id: str, reason: str = "Restaurant cancelled", authorization: str = Header(...)):
    """Cancel an order"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    await db.orders.update_one(
        {"id": order_id, "restaurant_id": admin["restaurant_id"]},
        {"$set": {
            "status": "cancelled",
            "cancelled_at": datetime.utcnow().isoformat(),
            "cancellation_reason": reason
        }}
    )
    
    return {"message": "Order cancelled"}

# Menu Management
@router.get("/menu")
async def get_menu_items(authorization: str = Header(...)):
    """Get all menu items for the restaurant"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    items = await db.menu_items.find(
        {"restaurant_id": admin["restaurant_id"]},
        {"_id": 0}
    ).to_list(200)
    
    return items

@router.post("/menu")
async def add_menu_item(
    name: dict,  # {en, tr, ka, ru}
    description: str,
    price: float,
    image: str,
    category: str = "main",
    authorization: str = Header(...)
):
    """Add a new menu item"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    item_doc = {
        "id": str(uuid.uuid4()),
        "restaurant_id": admin["restaurant_id"],
        "name": name,
        "description": description,
        "price": price,
        "image": image,
        "category": category,
        "is_available": True,
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db.menu_items.insert_one(item_doc)
    
    return item_doc

@router.put("/menu/{item_id}")
async def update_menu_item(
    item_id: str,
    name: dict = None,
    description: str = None,
    price: float = None,
    image: str = None,
    category: str = None,
    is_available: bool = None,
    authorization: str = Header(...)
):
    """Update a menu item"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    update_data = {}
    if name is not None: update_data["name"] = name
    if description is not None: update_data["description"] = description
    if price is not None: update_data["price"] = price
    if image is not None: update_data["image"] = image
    if category is not None: update_data["category"] = category
    if is_available is not None: update_data["is_available"] = is_available
    
    if update_data:
        await db.menu_items.update_one(
            {"id": item_id, "restaurant_id": admin["restaurant_id"]},
            {"$set": update_data}
        )
    
    item = await db.menu_items.find_one({"id": item_id}, {"_id": 0})
    return item

@router.delete("/menu/{item_id}")
async def delete_menu_item(item_id: str, authorization: str = Header(...)):
    """Delete a menu item"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    await db.menu_items.delete_one({"id": item_id, "restaurant_id": admin["restaurant_id"]})
    
    return {"message": "Menu item deleted"}

# Restaurant Settings
@router.put("/settings")
async def update_restaurant_settings(
    is_active: bool = None,
    delivery_time: str = None,
    delivery_fee: float = None,
    authorization: str = Header(...)
):
    """Update restaurant settings"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    update_data = {}
    if is_active is not None: update_data["is_active"] = is_active
    if delivery_time is not None: update_data["delivery_time"] = delivery_time
    if delivery_fee is not None: update_data["delivery_fee"] = delivery_fee
    
    if update_data:
        await db.restaurants.update_one(
            {"id": admin["restaurant_id"]},
            {"$set": update_data}
        )
    
    restaurant = await db.restaurants.find_one({"id": admin["restaurant_id"]}, {"_id": 0})
    return restaurant

# Statistics
@router.get("/stats")
async def get_restaurant_stats(authorization: str = Header(...)):
    """Get restaurant statistics"""
    admin_id = get_admin_id_from_token(authorization)
    admin = await db.restaurant_admins.find_one({"id": admin_id})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    
    restaurant_id = admin["restaurant_id"]
    today = date.today().isoformat()
    
    # Total orders
    total_orders = await db.orders.count_documents({"restaurant_id": restaurant_id})
    
    # Today's orders - handle both datetime and string formats
    from datetime import datetime as dt
    today_start = dt.strptime(today, "%Y-%m-%d")
    today_end = dt.strptime(today + "T23:59:59", "%Y-%m-%dT%H:%M:%S")
    
    today_orders = await db.orders.count_documents({
        "restaurant_id": restaurant_id,
        "$or": [
            {"created_at": {"$gte": today_start, "$lte": today_end}},
            {"created_at": {"$regex": f"^{today}"}}
        ]
    })
    
    # Pending orders
    pending_orders = await db.orders.count_documents({
        "restaurant_id": restaurant_id,
        "status": {"$in": ["pending", "confirmed"]}
    })
    
    # Calculate revenue
    orders = await db.orders.find(
        {"restaurant_id": restaurant_id, "status": "delivered"},
        {"total": 1, "created_at": 1}
    ).to_list(1000)
    
    total_revenue = sum(o.get("total", 0) for o in orders)
    
    # Handle today_revenue with both datetime and string formats
    today_revenue = 0
    for o in orders:
        created_at = o.get("created_at")
        if created_at:
            if isinstance(created_at, str) and created_at.startswith(today):
                today_revenue += o.get("total", 0)
            elif hasattr(created_at, 'strftime') and created_at.strftime("%Y-%m-%d") == today:
                today_revenue += o.get("total", 0)
    
    # Get restaurant rating
    restaurant = await db.restaurants.find_one({"id": restaurant_id}, {"_id": 0})
    
    return {
        "total_orders": total_orders,
        "today_orders": today_orders,
        "pending_orders": pending_orders,
        "total_revenue": round(total_revenue, 2),
        "today_revenue": round(today_revenue, 2),
        "rating": restaurant.get("rating", 0),
        "review_count": restaurant.get("review_count", 0)
    }
