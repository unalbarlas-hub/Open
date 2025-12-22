from fastapi import APIRouter, HTTPException, status, Depends
from auth import get_current_user_id
from typing import List, Optional
import uuid

router = APIRouter(prefix="/api/groceries", tags=["Groceries"])

db = None

def set_db(database):
    global db
    db = database

@router.get("/stores")
async def get_grocery_stores():
    """Get all grocery stores"""
    stores = await db.grocery_stores.find({}, {"_id": 0}).to_list(100)
    return stores

@router.get("/stores/{store_id}")
async def get_grocery_store(store_id: str):
    """Get a specific grocery store with products"""
    store = await db.grocery_stores.find_one({"id": store_id}, {"_id": 0})
    
    if not store:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Store not found"
        )
    
    # Get products for this store
    products = await db.grocery_products.find(
        {"store_id": store_id},
        {"_id": 0}
    ).to_list(100)
    
    store["products"] = products
    return store

@router.get("/products")
async def get_grocery_products(category: Optional[str] = None):
    """Get grocery products, optionally filtered by category"""
    query = {}
    if category:
        query["category"] = category
    
    products = await db.grocery_products.find(query, {"_id": 0}).to_list(100)
    return products

@router.get("/categories")
async def get_grocery_categories():
    """Get all grocery categories"""
    categories = await db.grocery_products.distinct("category")
    return categories
