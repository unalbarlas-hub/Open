"""Seed database with initial restaurant and menu data"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
import uuid
from datetime import datetime

load_dotenv()

# Restaurant data from mock
restaurants_data = [
    {
        "id": str(uuid.uuid4()),
        "name": "Pita Döner",
        "name_ka": "პიტას დონერი",
        "image": "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop",
        "cuisine": {"en": "Döner, Turkish", "tr": "Döner, Türk Mutfağı", "ka": "დონერი, თურქული", "ru": "Донер, Турецкая"},
        "rating": 4.7,
        "review_count": 1250,
        "delivery_time": "20-30",
        "delivery_fee": 3,
        "discount": "15% off",
        "is_premium": True,
        "is_new": False,
        "category": "doner",
        "is_active": True,
        "created_at": datetime.utcnow()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Köfte Express",
        "name_ka": "ქიოფთე ექსპრესი",
        "image": "https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400&h=300&fit=crop",
        "cuisine": {"en": "Köfte, Turkish", "tr": "Köfte, Türk Mutfağı", "ka": "ქიოფთე, თურქული", "ru": "Кёфте, Турецкая"},
        "rating": 4.5,
        "review_count": 890,
        "delivery_time": "15-25",
        "delivery_fee": 0,
        "discount": None,
        "is_premium": True,
        "is_new": False,
        "category": "turkish",
        "is_active": True,
        "created_at": datetime.utcnow()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Pizza Mozza",
        "name_ka": "პიცა მოცა",
        "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop",
        "cuisine": {"en": "Pizza, Italian", "tr": "Pizza, İtalyan", "ka": "პიცა, იტალიური", "ru": "Пицца, Итальянская"},
        "rating": 4.8,
        "review_count": 2100,
        "delivery_time": "25-35",
        "delivery_fee": 5,
        "discount": "Buy 1 Get 1",
        "is_premium": True,
        "is_new": False,
        "category": "pizza",
        "is_active": True,
        "created_at": datetime.utcnow()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "GoBurger",
        "name_ka": "გობურგერი",
        "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop",
        "cuisine": {"en": "Burgers, American", "tr": "Burger, Amerikan", "ka": "ბურგერი, ამერიკული", "ru": "Бургеры, Американская"},
        "rating": 4.6,
        "review_count": 1560,
        "delivery_time": "20-30",
        "delivery_fee": 4,
        "discount": "20% off",
        "is_premium": False,
        "is_new": False,
        "category": "burgers",
        "is_active": True,
        "created_at": datetime.utcnow()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Gold Patso",
        "name_ka": "ოქროს პაცო",
        "image": "https://images.unsplash.com/photo-1586816001966-79b736744398?w=400&h=300&fit=crop",
        "cuisine": {"en": "Fast Food, Burgers", "tr": "Fast Food, Burger", "ka": "ფასტ ფუდი, ბურგერი", "ru": "Фаст фуд, Бургеры"},
        "rating": 4.3,
        "review_count": 980,
        "delivery_time": "15-25",
        "delivery_fee": 0,
        "discount": None,
        "is_premium": False,
        "is_new": False,
        "category": "burgers",
        "is_active": True,
        "created_at": datetime.utcnow()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Urfa Kebap",
        "name_ka": "ურფა კებაბი",
        "image": "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400&h=300&fit=crop",
        "cuisine": {"en": "Kebab, Turkish", "tr": "Kebap, Türk Mutfağı", "ka": "კებაბი, თურქული", "ru": "Кебаб, Турецкая"},
        "rating": 4.8,
        "review_count": 2340,
        "delivery_time": "25-40",
        "delivery_fee": 0,
        "discount": "25% off",
        "is_premium": True,
        "is_new": False,
        "category": "kebab",
        "is_active": True,
        "created_at": datetime.utcnow()
    }
]

# Menu items for each restaurant
menu_items_template = [
    {"name": {"en": "Döner Wrap", "tr": "Döner Dürüm", "ka": "დონერი ლავაში", "ru": "Донер в лаваше"}, "description": "Fresh döner meat, vegetables, sauce", "price": 8.99, "image": "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=200&h=150&fit=crop"},
    {"name": {"en": "Cheese Pizza", "tr": "Peynirli Pizza", "ka": "ყველიანი პიცა", "ru": "Сырная пицца"}, "description": "Mozzarella, tomato sauce, basil", "price": 12.99, "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=150&fit=crop"},
    {"name": {"en": "Classic Burger", "tr": "Klasik Burger", "ka": "კლასიკური ბურგერი", "ru": "Классический бургер"}, "description": "Beef patty, lettuce, tomato, cheese", "price": 10.99, "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=150&fit=crop"},
    {"name": {"en": "Adana Kebab", "tr": "Adana Kebap", "ka": "ადანა კებაბი", "ru": "Адана кебаб"}, "description": "Spicy minced meat kebab", "price": 14.99, "image": "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=200&h=150&fit=crop"},
    {"name": {"en": "French Fries", "tr": "Patates Kızartması", "ka": "ფრი, კარტოფილი", "ru": "Картофель фри"}, "description": "Crispy golden fries", "price": 3.99, "image": "https://images.unsplash.com/photo-1630384060421-cb20aed08bf8?w=200&h=150&fit=crop"},
    {"name": {"en": "Ayran", "tr": "Ayran", "ka": "აირანი", "ru": "Айран"}, "description": "Traditional yogurt drink", "price": 2.49, "image": "https://images.unsplash.com/photo-1544252890-c3e95e463348?w=200&h=150&fit=crop"},
]

async def seed_database():
    mongo_url = os.environ.get('MONGO_URL')
    db_name = os.environ.get('DB_NAME', 'motana')
    
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    # Clear existing data
    await db.restaurants.delete_many({})
    await db.menu_items.delete_many({})
    
    print("Seeding restaurants...")
    
    for restaurant in restaurants_data:
        await db.restaurants.insert_one(restaurant)
        print(f"  Added: {restaurant['name']}")
        
        # Add menu items for each restaurant
        for item in menu_items_template:
            menu_item = {
                "id": str(uuid.uuid4()),
                "restaurant_id": restaurant["id"],
                "name": item["name"],
                "description": item["description"],
                "price": item["price"],
                "image": item["image"],
                "category": "main",
                "is_available": True,
                "created_at": datetime.utcnow()
            }
            await db.menu_items.insert_one(menu_item)
    
    print(f"\nSeeded {len(restaurants_data)} restaurants with menu items!")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
