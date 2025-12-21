from fastapi import APIRouter, HTTPException, Depends
from models import Cart, CartItem, CartItemCreate
from auth import get_current_user_id
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/cart", tags=["Cart"])

db = None

def set_db(database):
    global db
    db = database

async def get_or_create_cart(user_id: str) -> dict:
    """Get existing cart or create new one"""
    cart = await db.carts.find_one({"user_id": user_id}, {"_id": 0})
    if not cart:
        cart = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "restaurant_id": None,
            "items": [],
            "updated_at": datetime.utcnow().isoformat()
        }
        await db.carts.insert_one(cart)
    return cart

async def calculate_cart_totals(cart: dict) -> dict:
    """Calculate cart totals"""
    subtotal = 0
    delivery_fee = 0
    restaurant = None
    
    if cart.get("restaurant_id"):
        restaurant = await db.restaurants.find_one({"id": cart["restaurant_id"]}, {"_id": 0})
        if restaurant:
            delivery_fee = restaurant.get("delivery_fee", 0)
    
    enriched_items = []
    for item in cart.get("items", []):
        menu_item = await db.menu_items.find_one({"id": item["menu_item_id"]}, {"_id": 0})
        if menu_item:
            subtotal += menu_item["price"] * item["quantity"]
            enriched_items.append({
                **item,
                "menu_item": menu_item
            })
    
    return {
        "id": cart["id"],
        "user_id": cart["user_id"],
        "restaurant_id": cart.get("restaurant_id"),
        "restaurant": restaurant,
        "items": enriched_items,
        "subtotal": round(subtotal, 2),
        "delivery_fee": delivery_fee,
        "total": round(subtotal + delivery_fee, 2),
        "updated_at": cart.get("updated_at")
    }

@router.get("")
async def get_cart(user_id: str = Depends(get_current_user_id)):
    """Get current user's cart"""
    cart = await get_or_create_cart(user_id)
    return await calculate_cart_totals(cart)

@router.post("/items")
async def add_to_cart(item_data: CartItemCreate, user_id: str = Depends(get_current_user_id)):
    """Add item to cart"""
    # Get menu item
    menu_item = await db.menu_items.find_one({"id": item_data.menu_item_id})
    if not menu_item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    
    cart = await get_or_create_cart(user_id)
    
    # Check if cart has items from different restaurant
    if cart.get("restaurant_id") and cart["restaurant_id"] != menu_item["restaurant_id"]:
        raise HTTPException(
            status_code=400, 
            detail="Cart contains items from another restaurant. Clear cart first."
        )
    
    # Check if item already exists in cart
    existing_item_index = None
    for i, item in enumerate(cart.get("items", [])):
        if item["menu_item_id"] == item_data.menu_item_id:
            existing_item_index = i
            break
    
    if existing_item_index is not None:
        # Update quantity
        cart["items"][existing_item_index]["quantity"] += item_data.quantity
    else:
        # Add new item
        new_item = {
            "id": str(uuid.uuid4()),
            "menu_item_id": item_data.menu_item_id,
            "quantity": item_data.quantity,
            "special_instructions": item_data.special_instructions
        }
        cart["items"].append(new_item)
    
    # Update cart
    await db.carts.update_one(
        {"user_id": user_id},
        {"$set": {
            "restaurant_id": menu_item["restaurant_id"],
            "items": cart["items"],
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    updated_cart = await db.carts.find_one({"user_id": user_id}, {"_id": 0})
    return await calculate_cart_totals(updated_cart)

@router.put("/items/{item_id}")
async def update_cart_item(item_id: str, quantity: int, user_id: str = Depends(get_current_user_id)):
    """Update cart item quantity"""
    cart = await db.carts.find_one({"user_id": user_id}, {"_id": 0})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    item_found = False
    for item in cart.get("items", []):
        if item["id"] == item_id:
            if quantity <= 0:
                cart["items"].remove(item)
            else:
                item["quantity"] = quantity
            item_found = True
            break
    
    if not item_found:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    # If cart is empty, clear restaurant_id
    if not cart["items"]:
        cart["restaurant_id"] = None
    
    await db.carts.update_one(
        {"user_id": user_id},
        {"$set": {
            "restaurant_id": cart["restaurant_id"],
            "items": cart["items"],
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    updated_cart = await db.carts.find_one({"user_id": user_id}, {"_id": 0})
    return await calculate_cart_totals(updated_cart)

@router.delete("/items/{item_id}")
async def remove_cart_item(item_id: str, user_id: str = Depends(get_current_user_id)):
    """Remove item from cart"""
    return await update_cart_item(item_id, 0, user_id)

@router.delete("")
async def clear_cart(user_id: str = Depends(get_current_user_id)):
    """Clear entire cart"""
    await db.carts.update_one(
        {"user_id": user_id},
        {"$set": {
            "restaurant_id": None,
            "items": [],
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    return {"message": "Cart cleared"}
