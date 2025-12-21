from fastapi import APIRouter, HTTPException, Depends
from models import Order, OrderCreate, OrderItem, OrderStatus, PaymentStatus, PaymentMethod, RatingCreate, Rating
from auth import get_current_user_id
from datetime import datetime
from typing import List
import uuid

router = APIRouter(prefix="/api/orders", tags=["Orders"])

db = None

def set_db(database):
    global db
    db = database

@router.post("", response_model=Order)
async def create_order(order_data: OrderCreate, user_id: str = Depends(get_current_user_id)):
    """Create a new order from cart"""
    # Get cart
    cart = await db.carts.find_one({"user_id": user_id})
    if not cart or not cart.get("items"):
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    # Get address
    address = await db.addresses.find_one({"id": order_data.address_id, "user_id": user_id})
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    
    # Get restaurant
    restaurant = await db.restaurants.find_one({"id": cart["restaurant_id"]})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    # Build order items
    order_items = []
    subtotal = 0
    
    for cart_item in cart["items"]:
        menu_item = await db.menu_items.find_one({"id": cart_item["menu_item_id"]})
        if menu_item:
            item_total = menu_item["price"] * cart_item["quantity"]
            subtotal += item_total
            order_items.append({
                "menu_item_id": menu_item["id"],
                "name": menu_item["name"].get("en", ""),
                "price": menu_item["price"],
                "quantity": cart_item["quantity"]
            })
    
    delivery_fee = restaurant.get("delivery_fee", 0)
    total = subtotal + delivery_fee
    
    # Determine payment status
    if order_data.payment_method == PaymentMethod.CASH:
        payment_status = PaymentStatus.PENDING
    elif order_data.stripe_payment_intent_id:
        payment_status = PaymentStatus.PAID
    else:
        payment_status = PaymentStatus.PENDING
    
    # Create order
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id,
        "user_id": user_id,
        "restaurant_id": cart["restaurant_id"],
        "address_id": order_data.address_id,
        "items": order_items,
        "subtotal": round(subtotal, 2),
        "delivery_fee": delivery_fee,
        "total": round(total, 2),
        "payment_method": order_data.payment_method.value,
        "payment_status": payment_status.value,
        "stripe_payment_intent_id": order_data.stripe_payment_intent_id,
        "status": OrderStatus.PENDING.value,
        "special_instructions": order_data.special_instructions,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "delivered_at": None
    }
    
    await db.orders.insert_one(order_doc)
    
    # Clear cart
    await db.carts.update_one(
        {"user_id": user_id},
        {"$set": {"restaurant_id": None, "items": [], "updated_at": datetime.utcnow()}}
    )
    
    # Add restaurant and address to response
    order_doc["restaurant"] = restaurant
    order_doc["address"] = address
    
    return Order(**order_doc)

@router.get("", response_model=List[Order])
async def get_orders(user_id: str = Depends(get_current_user_id)):
    """Get all orders for current user"""
    orders = await db.orders.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    enriched_orders = []
    for order in orders:
        restaurant = await db.restaurants.find_one({"id": order["restaurant_id"]}, {"_id": 0})
        address = await db.addresses.find_one({"id": order["address_id"]}, {"_id": 0})
        rating = await db.ratings.find_one({"order_id": order["id"]}, {"_id": 0})
        
        # Enrich items with menu item details
        enriched_items = []
        for item in order.get("items", []):
            menu_item = await db.menu_items.find_one({"id": item.get("menu_item_id")}, {"_id": 0})
            enriched_items.append({
                **item,
                "menu_item": menu_item
            })
        
        order["restaurant"] = restaurant
        order["address"] = address
        order["items"] = enriched_items
        order["rating"] = rating
        enriched_orders.append(order)
    
    return enriched_orders

@router.get("/{order_id}", response_model=Order)
async def get_order(order_id: str, user_id: str = Depends(get_current_user_id)):
    """Get a specific order"""
    order = await db.orders.find_one({"id": order_id, "user_id": user_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    restaurant = await db.restaurants.find_one({"id": order["restaurant_id"]})
    address = await db.addresses.find_one({"id": order["address_id"]})
    order["restaurant"] = restaurant
    order["address"] = address
    
    return Order(**order)

@router.put("/{order_id}/status")
async def update_order_status(order_id: str, status: OrderStatus, user_id: str = Depends(get_current_user_id)):
    """Update order status (for demo/testing)"""
    order = await db.orders.find_one({"id": order_id, "user_id": user_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    update_data = {
        "status": status.value,
        "updated_at": datetime.utcnow()
    }
    
    if status == OrderStatus.DELIVERED:
        update_data["delivered_at"] = datetime.utcnow()
        # If cash payment, mark as paid on delivery
        if order["payment_method"] == "cash":
            update_data["payment_status"] = PaymentStatus.PAID.value
    
    await db.orders.update_one({"id": order_id}, {"$set": update_data})
    
    return {"message": f"Order status updated to {status.value}"}

@router.post("/{order_id}/simulate-progress")
async def simulate_order_progress(order_id: str, user_id: str = Depends(get_current_user_id)):
    """Simulate order progress through all stages (for demo purposes)"""
    order = await db.orders.find_one({"id": order_id, "user_id": user_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    current_status = order["status"]
    status_flow = ["pending", "confirmed", "preparing", "on_the_way", "arriving", "delivered"]
    
    try:
        current_index = status_flow.index(current_status)
        if current_index < len(status_flow) - 1:
            next_status = status_flow[current_index + 1]
            
            update_data = {
                "status": next_status,
                "updated_at": datetime.utcnow().isoformat()
            }
            
            if next_status == "delivered":
                update_data["delivered_at"] = datetime.utcnow().isoformat()
                if order["payment_method"] == "cash":
                    update_data["payment_status"] = PaymentStatus.PAID.value
            
            await db.orders.update_one({"id": order_id}, {"$set": update_data})
            
            return {"message": f"Order progressed to {next_status}", "new_status": next_status}
        else:
            return {"message": "Order already delivered", "new_status": current_status}
    except ValueError:
        return {"message": "Invalid current status", "new_status": current_status}

@router.post("/{order_id}/rating", response_model=Rating)
async def rate_order(order_id: str, rating_data: RatingCreate, user_id: str = Depends(get_current_user_id)):
    """Rate an order (only after delivery)"""
    order = await db.orders.find_one({"id": order_id, "user_id": user_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order["status"] != OrderStatus.DELIVERED.value:
        raise HTTPException(status_code=400, detail="Can only rate delivered orders")
    
    # Check if already rated
    existing = await db.ratings.find_one({"order_id": order_id})
    if existing:
        raise HTTPException(status_code=400, detail="Order already rated")
    
    rating_id = str(uuid.uuid4())
    rating_doc = {
        "id": rating_id,
        "order_id": order_id,
        "user_id": user_id,
        "restaurant_id": order["restaurant_id"],
        "restaurant_rating": rating_data.restaurant_rating,
        "delivery_rating": rating_data.delivery_rating,
        "comment": rating_data.comment,
        "created_at": datetime.utcnow()
    }
    
    await db.ratings.insert_one(rating_doc)
    
    # Update restaurant rating
    all_ratings = await db.ratings.find({"restaurant_id": order["restaurant_id"]}).to_list(1000)
    if all_ratings:
        avg_rating = sum(r["restaurant_rating"] for r in all_ratings) / len(all_ratings)
        await db.restaurants.update_one(
            {"id": order["restaurant_id"]},
            {"$set": {"rating": round(avg_rating, 1), "review_count": len(all_ratings)}}
        )
    
    return Rating(**rating_doc)

@router.get("/{order_id}/rating")
async def get_order_rating(order_id: str, user_id: str = Depends(get_current_user_id)):
    """Get rating for an order"""
    rating = await db.ratings.find_one({"order_id": order_id, "user_id": user_id})
    if not rating:
        return None
    return Rating(**rating)
