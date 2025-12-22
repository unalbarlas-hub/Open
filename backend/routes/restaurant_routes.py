from fastapi import APIRouter, HTTPException, Query
from models import Restaurant, MenuItem
from typing import List, Optional

router = APIRouter(prefix="/api/restaurants", tags=["Restaurants"])

db = None

def set_db(database):
    global db
    db = database

@router.get("", response_model=List[Restaurant])
async def get_restaurants(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    free_delivery: Optional[bool] = Query(None),
    is_premium: Optional[bool] = Query(None),
    top_rated: Optional[bool] = Query(None)
):
    """Get all restaurants with filters"""
    query = {"is_active": True}
    
    if category and category != "all":
        query["category"] = category
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"name_ka": {"$regex": search, "$options": "i"}}
        ]
    
    if free_delivery:
        query["delivery_fee"] = 0
    
    if is_premium:
        query["is_premium"] = True
    
    if top_rated:
        query["rating"] = {"$gte": 4.5}
    
    restaurants = await db.restaurants.find(query).to_list(100)
    return [Restaurant(**r) for r in restaurants]

@router.get("/{restaurant_id}")
async def get_restaurant(restaurant_id: str):
    """Get a specific restaurant with menu items"""
    restaurant = await db.restaurants.find_one({"id": restaurant_id}, {"_id": 0})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    # Get menu items for the restaurant
    menu_items = await db.menu_items.find({
        "restaurant_id": restaurant_id,
        "is_available": True
    }, {"_id": 0}).to_list(100)
    
    restaurant["menu_items"] = menu_items
    return restaurant

@router.get("/{restaurant_id}/menu", response_model=List[MenuItem])
async def get_menu(restaurant_id: str):
    """Get menu items for a restaurant"""
    restaurant = await db.restaurants.find_one({"id": restaurant_id})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    items = await db.menu_items.find({
        "restaurant_id": restaurant_id,
        "is_available": True
    }).to_list(100)
    
    return [MenuItem(**item) for item in items]

@router.get("/{restaurant_id}/ratings")
async def get_restaurant_ratings(restaurant_id: str):
    """Get ratings for a restaurant"""
    restaurant = await db.restaurants.find_one({"id": restaurant_id})
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    
    ratings = await db.ratings.find({"restaurant_id": restaurant_id}).sort("created_at", -1).to_list(50)
    
    # Calculate average
    if ratings:
        avg_rating = sum(r["restaurant_rating"] for r in ratings) / len(ratings)
    else:
        avg_rating = 0
    
    return {
        "ratings": ratings,
        "average_rating": round(avg_rating, 1),
        "total_reviews": len(ratings)
    }
