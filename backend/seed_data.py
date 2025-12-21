"""Seed database with initial restaurant, menu, and vehicle data"""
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
        "created_at": datetime.utcnow().isoformat()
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
        "created_at": datetime.utcnow().isoformat()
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
        "created_at": datetime.utcnow().isoformat()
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
        "created_at": datetime.utcnow().isoformat()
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
        "created_at": datetime.utcnow().isoformat()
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
        "created_at": datetime.utcnow().isoformat()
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

# Vehicle data for car rental
vehicles_data = [
    {
        "id": str(uuid.uuid4()),
        "name": "Toyota Corolla",
        "name_translations": {"en": "Toyota Corolla", "tr": "Toyota Corolla", "ka": "Toyota Corolla", "ru": "Тойота Королла"},
        "type": "car",
        "image": "https://images.unsplash.com/photo-1623869675781-80aa31012a5a?w=400&h=300&fit=crop",
        "brand": "Toyota",
        "model": "Corolla",
        "year": 2023,
        "seats": 5,
        "transmission": "automatic",
        "fuel_type": "petrol",
        "hourly_rate": 8.0,
        "daily_rate": 45.0,
        "rating": 4.8,
        "review_count": 156,
        "is_available": True,
        "features": ["AC", "Bluetooth", "USB", "GPS"],
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Mercedes C-Class",
        "name_translations": {"en": "Mercedes C-Class", "tr": "Mercedes C-Serisi", "ka": "მერსედესი C-კლასი", "ru": "Мерседес C-Класс"},
        "type": "car",
        "image": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop",
        "brand": "Mercedes",
        "model": "C-Class",
        "year": 2024,
        "seats": 5,
        "transmission": "automatic",
        "fuel_type": "petrol",
        "hourly_rate": 15.0,
        "daily_rate": 85.0,
        "rating": 4.9,
        "review_count": 89,
        "is_available": True,
        "features": ["AC", "Bluetooth", "USB", "GPS", "Leather Seats", "Sunroof"],
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "BMW 3 Series",
        "name_translations": {"en": "BMW 3 Series", "tr": "BMW 3 Serisi", "ka": "BMW 3 სერია", "ru": "БМВ 3 Серия"},
        "type": "car",
        "image": "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop",
        "brand": "BMW",
        "model": "3 Series",
        "year": 2023,
        "seats": 5,
        "transmission": "automatic",
        "fuel_type": "petrol",
        "hourly_rate": 14.0,
        "daily_rate": 80.0,
        "rating": 4.7,
        "review_count": 112,
        "is_available": True,
        "features": ["AC", "Bluetooth", "USB", "GPS", "Sport Mode"],
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Hyundai Accent",
        "name_translations": {"en": "Hyundai Accent", "tr": "Hyundai Accent", "ka": "ჰიუნდაი აქცენტი", "ru": "Хендай Акцент"},
        "type": "car",
        "image": "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400&h=300&fit=crop",
        "brand": "Hyundai",
        "model": "Accent",
        "year": 2022,
        "seats": 5,
        "transmission": "manual",
        "fuel_type": "petrol",
        "hourly_rate": 6.0,
        "daily_rate": 35.0,
        "rating": 4.5,
        "review_count": 203,
        "is_available": True,
        "features": ["AC", "Bluetooth", "USB"],
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Honda PCX 125",
        "name_translations": {"en": "Honda PCX 125", "tr": "Honda PCX 125", "ka": "ჰონდა PCX 125", "ru": "Хонда PCX 125"},
        "type": "scooter",
        "image": "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400&h=300&fit=crop",
        "brand": "Honda",
        "model": "PCX 125",
        "year": 2023,
        "seats": 2,
        "transmission": "automatic",
        "fuel_type": "petrol",
        "hourly_rate": 3.0,
        "daily_rate": 18.0,
        "rating": 4.6,
        "review_count": 87,
        "is_available": True,
        "features": ["Storage Box", "USB Charger"],
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Yamaha NMAX",
        "name_translations": {"en": "Yamaha NMAX", "tr": "Yamaha NMAX", "ka": "იამაჰა NMAX", "ru": "Ямаха NMAX"},
        "type": "scooter",
        "image": "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=400&h=300&fit=crop",
        "brand": "Yamaha",
        "model": "NMAX",
        "year": 2023,
        "seats": 2,
        "transmission": "automatic",
        "fuel_type": "petrol",
        "hourly_rate": 3.5,
        "daily_rate": 20.0,
        "rating": 4.7,
        "review_count": 64,
        "is_available": True,
        "features": ["ABS", "Storage Box", "LED Lights"],
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Kawasaki Ninja 400",
        "name_translations": {"en": "Kawasaki Ninja 400", "tr": "Kawasaki Ninja 400", "ka": "კავასაკი ნინძა 400", "ru": "Кавасаки Ниндзя 400"},
        "type": "motorcycle",
        "image": "https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=400&h=300&fit=crop",
        "brand": "Kawasaki",
        "model": "Ninja 400",
        "year": 2023,
        "seats": 2,
        "transmission": "manual",
        "fuel_type": "petrol",
        "hourly_rate": 8.0,
        "daily_rate": 50.0,
        "rating": 4.8,
        "review_count": 45,
        "is_available": True,
        "features": ["ABS", "Slipper Clutch", "LED Lights"],
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Honda CB500F",
        "name_translations": {"en": "Honda CB500F", "tr": "Honda CB500F", "ka": "ჰონდა CB500F", "ru": "Хонда CB500F"},
        "type": "motorcycle",
        "image": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=400&h=300&fit=crop",
        "brand": "Honda",
        "model": "CB500F",
        "year": 2023,
        "seats": 2,
        "transmission": "manual",
        "fuel_type": "petrol",
        "hourly_rate": 7.0,
        "daily_rate": 45.0,
        "rating": 4.6,
        "review_count": 38,
        "is_available": True,
        "features": ["ABS", "Digital Display"],
        "created_at": datetime.utcnow().isoformat()
    }
]

async def seed_database():
    mongo_url = os.environ.get('MONGO_URL')
    db_name = os.environ.get('DB_NAME', 'motana')
    
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    # Clear existing data
    await db.restaurants.delete_many({})
    await db.menu_items.delete_many({})
    await db.vehicles.delete_many({})
    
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
                "created_at": datetime.utcnow().isoformat()
            }
            await db.menu_items.insert_one(menu_item)
    
    print(f"\nSeeded {len(restaurants_data)} restaurants with menu items!")
    
    print("\nSeeding vehicles...")
    
    for vehicle in vehicles_data:
        await db.vehicles.insert_one(vehicle)
        print(f"  Added: {vehicle['name']} ({vehicle['type']})")
    
    print(f"\nSeeded {len(vehicles_data)} vehicles!")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
