from fastapi import APIRouter, HTTPException, status, Depends
from models import Address, AddressCreate
from auth import get_current_user_id
from typing import List
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/addresses", tags=["Addresses"])

db = None

def set_db(database):
    global db
    db = database

@router.post("", response_model=Address)
async def create_address(address_data: AddressCreate, user_id: str = Depends(get_current_user_id)):
    """Create a new address"""
    address_id = str(uuid.uuid4())
    
    # If this is set as default, unset other defaults
    if address_data.is_default:
        await db.addresses.update_many(
            {"user_id": user_id, "is_default": True},
            {"$set": {"is_default": False}}
        )
    
    # Check if user has no addresses, make this default
    count = await db.addresses.count_documents({"user_id": user_id})
    is_default = address_data.is_default or count == 0
    
    address_doc = {
        "id": address_id,
        "user_id": user_id,
        "label": address_data.label.value,
        "full_address": address_data.full_address,
        "city": address_data.city,
        "district": address_data.district,
        "building": address_data.building,
        "floor": address_data.floor,
        "apartment": address_data.apartment,
        "instructions": address_data.instructions,
        "latitude": address_data.latitude,
        "longitude": address_data.longitude,
        "is_default": is_default,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    await db.addresses.insert_one(address_doc)
    
    return Address(**address_doc)

@router.get("", response_model=List[Address])
async def get_addresses(user_id: str = Depends(get_current_user_id)):
    """Get all addresses for current user"""
    addresses = await db.addresses.find({"user_id": user_id}).sort("is_default", -1).to_list(100)
    return [Address(**addr) for addr in addresses]

@router.get("/{address_id}", response_model=Address)
async def get_address(address_id: str, user_id: str = Depends(get_current_user_id)):
    """Get a specific address"""
    address = await db.addresses.find_one({"id": address_id, "user_id": user_id})
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    return Address(**address)

@router.put("/{address_id}", response_model=Address)
async def update_address(address_id: str, address_data: AddressCreate, user_id: str = Depends(get_current_user_id)):
    """Update an address"""
    existing = await db.addresses.find_one({"id": address_id, "user_id": user_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Address not found")
    
    # If setting as default, unset others
    if address_data.is_default:
        await db.addresses.update_many(
            {"user_id": user_id, "is_default": True, "id": {"$ne": address_id}},
            {"$set": {"is_default": False}}
        )
    
    update_doc = {
        "label": address_data.label.value,
        "full_address": address_data.full_address,
        "city": address_data.city,
        "district": address_data.district,
        "building": address_data.building,
        "floor": address_data.floor,
        "apartment": address_data.apartment,
        "instructions": address_data.instructions,
        "latitude": address_data.latitude,
        "longitude": address_data.longitude,
        "is_default": address_data.is_default,
        "updated_at": datetime.utcnow()
    }
    
    await db.addresses.update_one({"id": address_id}, {"$set": update_doc})
    
    updated = await db.addresses.find_one({"id": address_id})
    return Address(**updated)

@router.delete("/{address_id}")
async def delete_address(address_id: str, user_id: str = Depends(get_current_user_id)):
    """Delete an address"""
    result = await db.addresses.delete_one({"id": address_id, "user_id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Address not found")
    return {"message": "Address deleted"}

@router.put("/{address_id}/default", response_model=Address)
async def set_default_address(address_id: str, user_id: str = Depends(get_current_user_id)):
    """Set an address as default"""
    existing = await db.addresses.find_one({"id": address_id, "user_id": user_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Address not found")
    
    # Unset all defaults
    await db.addresses.update_many(
        {"user_id": user_id},
        {"$set": {"is_default": False}}
    )
    
    # Set this as default
    await db.addresses.update_one(
        {"id": address_id},
        {"$set": {"is_default": True, "updated_at": datetime.utcnow()}}
    )
    
    updated = await db.addresses.find_one({"id": address_id})
    return Address(**updated)
