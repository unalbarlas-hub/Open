from fastapi import APIRouter, HTTPException, Depends, Query
from auth import get_current_user_id
from datetime import datetime, timedelta
from typing import Optional

router = APIRouter(prefix="/api/restaurant-admin", tags=["Restaurant Reports"])

db = None

def set_db(database):
    global db
    db = database

@router.get("/reports/overview")
async def get_reports_overview(restaurant_id: str, days: int = Query(default=7, le=90)):
    """Get overview reports for restaurant"""
    start_date = datetime.utcnow() - timedelta(days=days)
    start_str = start_date.isoformat()
    
    # Get orders in date range
    orders = await db.orders.find({
        "restaurant_id": restaurant_id,
        "created_at": {"$gte": start_str}
    }, {"_id": 0}).to_list(1000)
    
    # Calculate metrics
    total_orders = len(orders)
    total_revenue = sum(o.get("total", 0) for o in orders)
    completed_orders = len([o for o in orders if o.get("status") == "delivered"])
    cancelled_orders = len([o for o in orders if o.get("status") == "cancelled"])
    pending_orders = len([o for o in orders if o.get("status") in ["pending", "confirmed", "preparing"]])
    
    # Average order value
    avg_order_value = total_revenue / total_orders if total_orders > 0 else 0
    
    # Completion rate
    completion_rate = (completed_orders / total_orders * 100) if total_orders > 0 else 0
    
    # Daily breakdown
    daily_data = {}
    for order in orders:
        order_date = order.get("created_at", "")[:10]
        if order_date not in daily_data:
            daily_data[order_date] = {"orders": 0, "revenue": 0}
        daily_data[order_date]["orders"] += 1
        daily_data[order_date]["revenue"] += order.get("total", 0)
    
    return {
        "period_days": days,
        "total_orders": total_orders,
        "total_revenue": round(total_revenue, 2),
        "completed_orders": completed_orders,
        "cancelled_orders": cancelled_orders,
        "pending_orders": pending_orders,
        "avg_order_value": round(avg_order_value, 2),
        "completion_rate": round(completion_rate, 1),
        "daily_breakdown": daily_data
    }

@router.get("/reports/popular-items")
async def get_popular_items(restaurant_id: str, limit: int = Query(default=10, le=50)):
    """Get most popular menu items"""
    # Aggregate order items
    pipeline = [
        {"$match": {"restaurant_id": restaurant_id}},
        {"$unwind": "$items"},
        {"$group": {
            "_id": "$items.menu_item_id",
            "name": {"$first": "$items.name"},
            "total_quantity": {"$sum": "$items.quantity"},
            "total_revenue": {"$sum": {"$multiply": ["$items.price", "$items.quantity"]}}
        }},
        {"$sort": {"total_quantity": -1}},
        {"$limit": limit}
    ]
    
    popular_items = await db.orders.aggregate(pipeline).to_list(limit)
    
    return {
        "popular_items": [
            {
                "menu_item_id": item["_id"],
                "name": item["name"],
                "total_quantity": item["total_quantity"],
                "total_revenue": round(item["total_revenue"], 2)
            }
            for item in popular_items
        ]
    }

@router.get("/reports/hourly-orders")
async def get_hourly_orders(restaurant_id: str, days: int = Query(default=7, le=30)):
    """Get hourly order distribution"""
    start_date = datetime.utcnow() - timedelta(days=days)
    
    orders = await db.orders.find({
        "restaurant_id": restaurant_id,
        "created_at": {"$gte": start_date.isoformat()}
    }, {"_id": 0, "created_at": 1}).to_list(1000)
    
    hourly_counts = {str(h).zfill(2): 0 for h in range(24)}
    
    for order in orders:
        try:
            created_at = order.get("created_at", "")
            if "T" in created_at:
                hour = created_at.split("T")[1][:2]
                hourly_counts[hour] = hourly_counts.get(hour, 0) + 1
        except:
            pass
    
    return {
        "period_days": days,
        "hourly_distribution": hourly_counts,
        "peak_hour": max(hourly_counts, key=hourly_counts.get) if hourly_counts else "12"
    }

@router.get("/reports/ratings")
async def get_ratings_report(restaurant_id: str):
    """Get ratings breakdown"""
    ratings = await db.ratings.find(
        {"restaurant_id": restaurant_id},
        {"_id": 0}
    ).to_list(500)
    
    if not ratings:
        return {
            "total_ratings": 0,
            "average_rating": 0,
            "rating_distribution": {"5": 0, "4": 0, "3": 0, "2": 0, "1": 0}
        }
    
    distribution = {"5": 0, "4": 0, "3": 0, "2": 0, "1": 0}
    total = 0
    
    for r in ratings:
        rating = int(r.get("restaurant_rating", 5))
        distribution[str(rating)] = distribution.get(str(rating), 0) + 1
        total += rating
    
    return {
        "total_ratings": len(ratings),
        "average_rating": round(total / len(ratings), 1),
        "rating_distribution": distribution,
        "recent_reviews": ratings[:10]
    }

@router.get("/couriers/available")
async def get_available_couriers():
    """Get list of available couriers for assignment with location"""
    couriers = await db.couriers.find({
        "status": "online",
        "is_approved": True
    }, {"_id": 0}).to_list(50)
    
    return [
        {
            "id": c["id"],
            "name": c["name"],
            "phone": c.get("phone"),
            "vehicle_type": c.get("vehicle_type"),
            "rating": c.get("rating", 5.0),
            "total_deliveries": c.get("total_deliveries", 0),
            "latitude": c.get("current_latitude"),
            "longitude": c.get("current_longitude")
        }
        for c in couriers
    ]

@router.get("/couriers/nearby")
async def get_nearby_couriers(lat: float = 41.6168, lng: float = 41.6367, radius_km: float = 10):
    """Get nearby couriers with their locations for map display"""
    # Get all online and approved couriers
    couriers = await db.couriers.find({
        "status": {"$in": ["online", "busy"]},
        "is_approved": True,
        "current_latitude": {"$exists": True, "$ne": None}
    }, {"_id": 0}).to_list(100)
    
    # Calculate distance and filter (simple approximation)
    nearby = []
    for c in couriers:
        if c.get("current_latitude") and c.get("current_longitude"):
            # Approximate distance calculation (1 degree ≈ 111km)
            dlat = abs(c["current_latitude"] - lat) * 111
            dlng = abs(c["current_longitude"] - lng) * 85  # adjusted for latitude
            distance = (dlat**2 + dlng**2)**0.5
            
            if distance <= radius_km:
                nearby.append({
                    "id": c["id"],
                    "name": c["name"],
                    "phone": c.get("phone"),
                    "vehicle_type": c.get("vehicle_type"),
                    "rating": c.get("rating", 5.0),
                    "total_deliveries": c.get("total_deliveries", 0),
                    "latitude": c["current_latitude"],
                    "longitude": c["current_longitude"],
                    "status": c.get("status", "online"),
                    "distance_km": round(distance, 2)
                })
    
    # Sort by distance
    nearby.sort(key=lambda x: x["distance_km"])
    return nearby

@router.post("/orders/{order_id}/assign-courier")
async def assign_courier_to_order(order_id: str, courier_id: str):
    """Assign a courier to an order"""
    # Check order exists
    order = await db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Check courier exists and is online
    courier = await db.couriers.find_one({"id": courier_id, "status": "online"})
    if not courier:
        raise HTTPException(status_code=404, detail="Courier not found or offline")
    
    # Update order with courier info
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {
            "courier_id": courier_id,
            "courier_name": courier["name"],
            "courier_phone": courier.get("phone"),
            "status": "on_the_way",
            "courier_assigned_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }}
    )
    
    return {
        "message": "Courier assigned successfully",
        "order_id": order_id,
        "courier_id": courier_id,
        "courier_name": courier["name"]
    }
