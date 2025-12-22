from fastapi import APIRouter, HTTPException, status, Depends
from auth import get_current_user_id
from typing import List, Optional
import uuid

router = APIRouter(prefix="/api/pharmacy", tags=["Pharmacy"])

db = None

def set_db(database):
    global db
    db = database

@router.get("/stores")
async def get_pharmacies():
    """Get all pharmacies"""
    stores = await db.pharmacies.find({}, {"_id": 0}).to_list(100)
    return stores

@router.get("/stores/{store_id}")
async def get_pharmacy(store_id: str):
    """Get a specific pharmacy with products"""
    store = await db.pharmacies.find_one({"id": store_id}, {"_id": 0})
    
    if not store:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pharmacy not found"
        )
    
    # Get products for this pharmacy
    products = await db.pharmacy_products.find(
        {"store_id": store_id},
        {"_id": 0}
    ).to_list(100)
    
    store["products"] = products
    return store

@router.get("/products")
async def get_pharmacy_products(category: Optional[str] = None):
    """Get pharmacy products, optionally filtered by category"""
    query = {}
    if category:
        query["category"] = category
    
    products = await db.pharmacy_products.find(query, {"_id": 0}).to_list(100)
    return products

@router.get("/categories")
async def get_pharmacy_categories():
    """Get all pharmacy categories"""
    categories = await db.pharmacy_products.distinct("category")
    return categories
