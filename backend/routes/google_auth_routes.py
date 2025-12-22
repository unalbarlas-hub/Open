from fastapi import APIRouter, HTTPException, status, Request
from fastapi.responses import RedirectResponse
from models import User, AuthResponse
from auth import create_access_token, create_refresh_token
from datetime import datetime
import uuid
import os
import httpx

router = APIRouter(prefix="/api/auth", tags=["Google Auth"])

# Google OAuth Configuration
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET", "")

db = None

def set_db(database):
    global db
    db = database

@router.post("/google-login")
async def google_login(request: Request):
    """Handle Google OAuth token from frontend"""
    try:
        data = await request.json()
        credential = data.get("credential")
        
        if not credential:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No credential provided"
            )
        
        # Verify the Google token
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://oauth2.googleapis.com/tokeninfo?id_token={credential}"
            )
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid Google token"
                )
            
            google_info = response.json()
        
        google_id = google_info.get("sub")
        email = google_info.get("email")
        name = google_info.get("name", "")
        picture = google_info.get("picture", "")
        
        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email not found in Google response"
            )
        
        # Check if user exists
        user_doc = await db.users.find_one({
            "$or": [
                {"google_id": google_id},
                {"email": email}
            ]
        })
        
        if user_doc:
            # Update Google info if needed
            if not user_doc.get("google_id"):
                await db.users.update_one(
                    {"id": user_doc["id"]},
                    {"$set": {
                        "google_id": google_id,
                        "avatar_url": picture,
                        "updated_at": datetime.utcnow()
                    }}
                )
            user_id = user_doc["id"]
            user_name = user_doc["name"]
        else:
            # Create new user
            user_id = str(uuid.uuid4())
            user_doc = {
                "id": user_id,
                "email": email,
                "password_hash": None,
                "name": name,
                "phone": None,
                "google_id": google_id,
                "avatar_url": picture,
                "preferred_language": "en",
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
            await db.users.insert_one(user_doc)
            user_name = name
        
        # Create tokens
        access_token = create_access_token({"sub": user_id})
        refresh_token = create_refresh_token({"sub": user_id})
        
        user = User(
            id=user_id,
            email=email,
            name=user_name,
            google_id=google_id,
            avatar_url=picture
        )
        
        return AuthResponse(
            user=user,
            access_token=access_token,
            refresh_token=refresh_token
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Google authentication failed: {str(e)}"
        )

@router.get("/google-config")
async def get_google_config():
    """Get Google OAuth client ID for frontend"""
    return {
        "client_id": GOOGLE_CLIENT_ID,
        "is_configured": bool(GOOGLE_CLIENT_ID)
    }
