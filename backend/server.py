from fastapi import FastAPI
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL')
db_name = os.environ.get('DB_NAME', 'motana')
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

# Create FastAPI app
app = FastAPI(title="Motana API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Import and setup routes
from routes import (
    auth_routes, address_routes, restaurant_routes, cart_routes, 
    order_routes, payment_routes, vehicle_routes, courier_routes, 
    restaurant_admin_routes, google_auth_routes, rating_routes,
    grocery_routes, pharmacy_routes, courier_registration_routes,
    restaurant_registration_routes, menu_extras_routes, admin_reports_routes,
    super_admin_routes
)

# Set database for each route module
auth_routes.set_db(db)
address_routes.set_db(db)
restaurant_routes.set_db(db)
cart_routes.set_db(db)
order_routes.set_db(db)
payment_routes.set_db(db)
vehicle_routes.set_db(db)
courier_routes.set_db(db)
restaurant_admin_routes.set_db(db)
google_auth_routes.set_db(db)
rating_routes.set_db(db)
grocery_routes.set_db(db)
pharmacy_routes.set_db(db)
courier_registration_routes.set_db(db)
restaurant_registration_routes.set_db(db)
menu_extras_routes.set_db(db)
admin_reports_routes.set_db(db)
super_admin_routes.set_db(db)

# Include routers
app.include_router(auth_routes.router)
app.include_router(address_routes.router)
app.include_router(restaurant_routes.router)
app.include_router(cart_routes.router)
app.include_router(order_routes.router)
app.include_router(payment_routes.router)
app.include_router(vehicle_routes.router)
app.include_router(courier_routes.router)
app.include_router(restaurant_admin_routes.router)
app.include_router(google_auth_routes.router)
app.include_router(rating_routes.router)
app.include_router(grocery_routes.router)
app.include_router(pharmacy_routes.router)
app.include_router(courier_registration_routes.router)
app.include_router(restaurant_registration_routes.router)
app.include_router(menu_extras_routes.router)
app.include_router(admin_reports_routes.router)
app.include_router(super_admin_routes.router)

# Health check endpoint
@app.get("/api/")
async def root():
    return {"message": "Motana API is running", "version": "1.0.0"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "database": "connected"}

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
