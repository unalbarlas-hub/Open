from fastapi import APIRouter, HTTPException, status, Depends
from models import MenuExtra, MenuExtraCreate
from auth import get_current_user_id
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/menu-extras", tags=["Menu Extras"])

db = None

def set_db(database):
    global db
    db = database

@router.get("/item/{menu_item_id}")
async def get_menu_item_extras(menu_item_id: str):
    """Get extras and removable items for a menu item"""
    menu_item = await db.menu_items.find_one({"id": menu_item_id}, {"_id": 0})
    if not menu_item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    
    # Get extras (sauces, toppings, etc.)
    extras = await db.menu_extras.find({
        "menu_item_id": menu_item_id,
        "is_available": True
    }, {"_id": 0}).to_list(50)
    
    # Get removable ingredients
    removables = await db.menu_removables.find({
        "menu_item_id": menu_item_id
    }, {"_id": 0}).to_list(20)
    
    return {
        "menu_item_id": menu_item_id,
        "extras": extras,
        "removables": removables
    }

@router.get("/restaurant/{restaurant_id}")
async def get_restaurant_extras(restaurant_id: str):
    """Get all extras for a restaurant"""
    extras = await db.menu_extras.find({
        "restaurant_id": restaurant_id,
        "is_available": True
    }, {"_id": 0}).to_list(100)
    
    return extras

@router.post("/")
async def create_menu_extra(extra: MenuExtraCreate):
    """Create a new menu extra (admin only)"""
    extra_id = str(uuid.uuid4())
    extra_doc = {
        "id": extra_id,
        "restaurant_id": extra.restaurant_id,
        "menu_item_id": extra.menu_item_id,
        "name": extra.name,
        "name_translations": extra.name_translations or {},
        "price": extra.price,
        "is_free": extra.price == 0,
        "category": extra.category,  # sauce, topping, side, drink
        "is_available": True,
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db.menu_extras.insert_one(extra_doc)
    return extra_doc

@router.post("/removable")
async def create_removable_item(data: dict):
    """Create a removable ingredient for a menu item"""
    removable_id = str(uuid.uuid4())
    removable_doc = {
        "id": removable_id,
        "menu_item_id": data["menu_item_id"],
        "name": data["name"],
        "name_translations": data.get("name_translations", {}),
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db.menu_removables.insert_one(removable_doc)
    return removable_doc

@router.delete("/{extra_id}")
async def delete_menu_extra(extra_id: str):
    """Delete a menu extra"""
    result = await db.menu_extras.delete_one({"id": extra_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Extra not found")
    return {"message": "Extra deleted successfully"}
