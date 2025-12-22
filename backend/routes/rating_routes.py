from fastapi import APIRouter, HTTPException, status, Depends
from models import RatingCreate, Rating
from auth import get_current_user_id
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/ratings", tags=["Ratings"])

db = None

def set_db(database):
    global db
    db = database

@router.post("/{order_id}", response_model=Rating)
async def create_rating(order_id: str, rating_data: RatingCreate, user_id: str = Depends(get_current_user_id)):
    """Create a rating for a delivered order"""
    # Check if order exists and belongs to user
    order = await db.orders.find_one({"id": order_id, "user_id": user_id}, {"_id": 0})
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    if order.get("status") != "delivered":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Can only rate delivered orders"
        )
    
    # Check if already rated
    existing_rating = await db.ratings.find_one({"order_id": order_id})
    if existing_rating:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order already rated"
        )
    
    # Create rating
    rating_id = str(uuid.uuid4())
    rating_doc = {
        "id": rating_id,
        "order_id": order_id,
        "user_id": user_id,
        "restaurant_id": order.get("restaurant_id"),
        "restaurant_rating": rating_data.restaurant_rating,
        "delivery_rating": rating_data.delivery_rating,
        "comment": rating_data.comment,
        "created_at": datetime.utcnow().isoformat()
    }
    
    await db.ratings.insert_one(rating_doc)
    
    # Update restaurant average rating
    restaurant_id = order.get("restaurant_id")
    if restaurant_id:
        pipeline = [
            {"$match": {"restaurant_id": restaurant_id}},
            {"$group": {
                "_id": None,
                "avg_rating": {"$avg": "$restaurant_rating"},
                "count": {"$sum": 1}
            }}
        ]
        result = await db.ratings.aggregate(pipeline).to_list(1)
        if result:
            avg_rating = round(result[0]["avg_rating"], 1)
            review_count = result[0]["count"]
            await db.restaurants.update_one(
                {"id": restaurant_id},
                {"$set": {"rating": avg_rating, "review_count": review_count}}
            )
    
    return Rating(**rating_doc)

@router.get("/order/{order_id}")
async def get_order_rating(order_id: str, user_id: str = Depends(get_current_user_id)):
    """Get rating for an order"""
    rating = await db.ratings.find_one({"order_id": order_id, "user_id": user_id}, {"_id": 0})
    
    if not rating:
        return {"rated": False, "rating": None}
    
    return {"rated": True, "rating": rating}

@router.get("/restaurant/{restaurant_id}")
async def get_restaurant_ratings(restaurant_id: str, limit: int = 10):
    """Get ratings for a restaurant"""
    ratings = await db.ratings.find(
        {"restaurant_id": restaurant_id},
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    return ratings
