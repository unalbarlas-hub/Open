"""Seed database with initial restaurant, menu, vehicle, grocery and pharmacy data - All prices in Georgian Lari (₾)"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
import uuid
from datetime import datetime

load_dotenv()

# Restaurant data - prices in GEL (₾)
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
        "delivery_fee": 5,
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
        "delivery_fee": 8,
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
        "delivery_fee": 6,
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

# Menu items - prices in GEL (₾)
menu_items_template = [
    {"name": {"en": "Döner Wrap", "tr": "Döner Dürüm", "ka": "დონერი ლავაში", "ru": "Донер в лаваше"}, "description": "Fresh döner meat, vegetables, sauce", "price": 18.0, "image": "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=200&h=150&fit=crop", "category": "main"},
    {"name": {"en": "Cheese Pizza", "tr": "Peynirli Pizza", "ka": "ყველიანი პიცა", "ru": "Сырная пицца"}, "description": "Mozzarella, tomato sauce, basil", "price": 28.0, "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=150&fit=crop", "category": "main"},
    {"name": {"en": "Classic Burger", "tr": "Klasik Burger", "ka": "კლასიკური ბურგერი", "ru": "Классический бургер"}, "description": "Beef patty, lettuce, tomato, cheese", "price": 22.0, "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=150&fit=crop", "category": "main"},
    {"name": {"en": "Adana Kebab", "tr": "Adana Kebap", "ka": "ადანა კებაბი", "ru": "Адана кебаб"}, "description": "Spicy minced meat kebab", "price": 32.0, "image": "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=200&h=150&fit=crop", "category": "main"},
    {"name": {"en": "French Fries", "tr": "Patates Kızartması", "ka": "ფრი, კარტოფილი", "ru": "Картофель фри"}, "description": "Crispy golden fries", "price": 8.0, "image": "https://images.unsplash.com/photo-1630384060421-cb20aed08bf8?w=200&h=150&fit=crop", "category": "sides"},
    {"name": {"en": "Ayran", "tr": "Ayran", "ka": "აირანი", "ru": "Айран"}, "description": "Traditional yogurt drink", "price": 5.0, "image": "https://images.unsplash.com/photo-1544252890-c3e95e463348?w=200&h=150&fit=crop", "category": "drinks"},
    {"name": {"en": "Coca-Cola", "tr": "Coca-Cola", "ka": "კოკა-კოლა", "ru": "Кока-Кола"}, "description": "330ml", "price": 4.0, "image": "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=200&h=150&fit=crop", "category": "drinks"},
    {"name": {"en": "Baklava", "tr": "Baklava", "ka": "ბაქლავა", "ru": "Пахлава"}, "description": "Sweet pastry with nuts", "price": 12.0, "image": "https://images.unsplash.com/photo-1519676867240-f03562e64548?w=200&h=150&fit=crop", "category": "desserts"},
]

# Vehicle data - prices in GEL (₾)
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
        "hourly_rate": 20.0,
        "daily_rate": 120.0,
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
        "hourly_rate": 40.0,
        "daily_rate": 220.0,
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
        "hourly_rate": 35.0,
        "daily_rate": 200.0,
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
        "hourly_rate": 15.0,
        "daily_rate": 90.0,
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
        "hourly_rate": 8.0,
        "daily_rate": 45.0,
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
        "hourly_rate": 10.0,
        "daily_rate": 50.0,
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
        "hourly_rate": 20.0,
        "daily_rate": 130.0,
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
        "hourly_rate": 18.0,
        "daily_rate": 110.0,
        "rating": 4.6,
        "review_count": 38,
        "is_available": True,
        "features": ["ABS", "Digital Display"],
        "created_at": datetime.utcnow().isoformat()
    }
]

# Grocery stores - Batumi
grocery_stores_data = [
    {
        "id": str(uuid.uuid4()),
        "name": "Carrefour Batumi",
        "name_ka": "კარფური ბათუმი",
        "image": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
        "address": "26 May Square, Batumi",
        "rating": 4.5,
        "review_count": 320,
        "delivery_time": "30-45",
        "delivery_fee": 5,
        "is_open": True,
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Nikora",
        "name_ka": "ნიკორა",
        "image": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=400&h=300&fit=crop",
        "address": "Chavchavadze St, Batumi",
        "rating": 4.3,
        "review_count": 256,
        "delivery_time": "25-40",
        "delivery_fee": 3,
        "is_open": True,
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Spar",
        "name_ka": "სპარ",
        "image": "https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=400&h=300&fit=crop",
        "address": "Tbel Abuseridze St, Batumi",
        "rating": 4.6,
        "review_count": 189,
        "delivery_time": "20-35",
        "delivery_fee": 4,
        "is_open": True,
        "created_at": datetime.utcnow().isoformat()
    }
]

# Grocery products - prices in GEL (₾)
grocery_products_data = [
    # Dairy
    {"name": {"en": "Fresh Milk 1L", "tr": "Taze Süt 1L", "ka": "რძე 1ლ", "ru": "Молоко 1л"}, "price": 4.5, "image": "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&h=150&fit=crop", "category": "dairy", "unit": "1L"},
    {"name": {"en": "Greek Yogurt", "tr": "Yoğurt", "ka": "იოგურტი", "ru": "Йогурт"}, "price": 6.0, "image": "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&h=150&fit=crop", "category": "dairy", "unit": "500g"},
    {"name": {"en": "Cheese Slices", "tr": "Peynir Dilimleri", "ka": "ყველი", "ru": "Сыр"}, "price": 8.0, "image": "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=200&h=150&fit=crop", "category": "dairy", "unit": "200g"},
    {"name": {"en": "Butter", "tr": "Tereyağı", "ka": "კარაქი", "ru": "Масло"}, "price": 7.5, "image": "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=200&h=150&fit=crop", "category": "dairy", "unit": "200g"},
    # Bakery
    {"name": {"en": "White Bread", "tr": "Beyaz Ekmek", "ka": "პური", "ru": "Белый хлеб"}, "price": 2.5, "image": "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=200&h=150&fit=crop", "category": "bakery", "unit": "1 loaf"},
    {"name": {"en": "Lavash", "tr": "Lavaş", "ka": "ლავაში", "ru": "Лаваш"}, "price": 3.0, "image": "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=200&h=150&fit=crop", "category": "bakery", "unit": "4 pcs"},
    {"name": {"en": "Croissant", "tr": "Kruvasan", "ka": "კრუასანი", "ru": "Круассан"}, "price": 4.0, "image": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=200&h=150&fit=crop", "category": "bakery", "unit": "2 pcs"},
    # Fruits & Vegetables
    {"name": {"en": "Bananas", "tr": "Muz", "ka": "ბანანი", "ru": "Бананы"}, "price": 5.0, "image": "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&h=150&fit=crop", "category": "fruits", "unit": "1kg"},
    {"name": {"en": "Apples", "tr": "Elma", "ka": "ვაშლი", "ru": "Яблоки"}, "price": 4.5, "image": "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200&h=150&fit=crop", "category": "fruits", "unit": "1kg"},
    {"name": {"en": "Oranges", "tr": "Portakal", "ka": "ფორთოხალი", "ru": "Апельсины"}, "price": 6.0, "image": "https://images.unsplash.com/photo-1547514701-42782101795e?w=200&h=150&fit=crop", "category": "fruits", "unit": "1kg"},
    {"name": {"en": "Tomatoes", "tr": "Domates", "ka": "პომიდორი", "ru": "Помидоры"}, "price": 4.0, "image": "https://images.unsplash.com/photo-1546470427-227c7369a9e6?w=200&h=150&fit=crop", "category": "vegetables", "unit": "1kg"},
    {"name": {"en": "Cucumbers", "tr": "Salatalık", "ka": "კიტრი", "ru": "Огурцы"}, "price": 3.5, "image": "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=200&h=150&fit=crop", "category": "vegetables", "unit": "1kg"},
    {"name": {"en": "Potatoes", "tr": "Patates", "ka": "კარტოფილი", "ru": "Картофель"}, "price": 2.5, "image": "https://images.unsplash.com/photo-1518977676601-b53f82ber451?w=200&h=150&fit=crop", "category": "vegetables", "unit": "1kg"},
    {"name": {"en": "Onions", "tr": "Soğan", "ka": "ხახვი", "ru": "Лук"}, "price": 2.0, "image": "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=200&h=150&fit=crop", "category": "vegetables", "unit": "1kg"},
    # Drinks
    {"name": {"en": "Borjomi Water", "tr": "Borjomi Su", "ka": "ბორჯომი", "ru": "Боржоми"}, "price": 3.5, "image": "https://images.unsplash.com/photo-1560023907-5f339617ea55?w=200&h=150&fit=crop", "category": "drinks", "unit": "500ml"},
    {"name": {"en": "Orange Juice", "tr": "Portakal Suyu", "ka": "ფორთოხლის წვენი", "ru": "Апельсиновый сок"}, "price": 7.0, "image": "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=200&h=150&fit=crop", "category": "drinks", "unit": "1L"},
    {"name": {"en": "Coca-Cola", "tr": "Coca-Cola", "ka": "კოკა-კოლა", "ru": "Кока-Кола"}, "price": 4.0, "image": "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=200&h=150&fit=crop", "category": "drinks", "unit": "1L"},
    # Snacks
    {"name": {"en": "Chips", "tr": "Cips", "ka": "ჩიფსი", "ru": "Чипсы"}, "price": 5.5, "image": "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=200&h=150&fit=crop", "category": "snacks", "unit": "150g"},
    {"name": {"en": "Chocolate Bar", "tr": "Çikolata", "ka": "შოკოლადი", "ru": "Шоколад"}, "price": 4.5, "image": "https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=200&h=150&fit=crop", "category": "snacks", "unit": "100g"},
    {"name": {"en": "Nuts Mix", "tr": "Kuruyemiş", "ka": "თხილი", "ru": "Орехи"}, "price": 12.0, "image": "https://images.unsplash.com/photo-1536591375352-3d958f7f2c4a?w=200&h=150&fit=crop", "category": "snacks", "unit": "200g"},
    # Eggs & Meat
    {"name": {"en": "Eggs", "tr": "Yumurta", "ka": "კვერცხი", "ru": "Яйца"}, "price": 8.0, "image": "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=200&h=150&fit=crop", "category": "eggs", "unit": "10 pcs"},
    {"name": {"en": "Chicken Breast", "tr": "Tavuk Göğsü", "ka": "ქათმის ხორცი", "ru": "Куриная грудка"}, "price": 18.0, "image": "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=150&fit=crop", "category": "meat", "unit": "1kg"},
]

# Pharmacies - Batumi
pharmacies_data = [
    {
        "id": str(uuid.uuid4()),
        "name": "PSP Pharmacy",
        "name_ka": "ფსფ აფთიაქი",
        "image": "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&h=300&fit=crop",
        "address": "Gorgiladze St, Batumi",
        "rating": 4.7,
        "review_count": 450,
        "delivery_time": "20-35",
        "delivery_fee": 3,
        "is_open_24h": True,
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "GPC Pharmacy",
        "name_ka": "ჯიპისი აფთიაქი",
        "image": "https://images.unsplash.com/photo-1576602976047-174e57a47881?w=400&h=300&fit=crop",
        "address": "Rustaveli St, Batumi",
        "rating": 4.5,
        "review_count": 320,
        "delivery_time": "25-40",
        "delivery_fee": 4,
        "is_open_24h": False,
        "created_at": datetime.utcnow().isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Aversi Pharmacy",
        "name_ka": "ავერსი აფთიაქი",
        "image": "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=400&h=300&fit=crop",
        "address": "26 May Square, Batumi",
        "rating": 4.6,
        "review_count": 280,
        "delivery_time": "15-30",
        "delivery_fee": 5,
        "is_open_24h": True,
        "created_at": datetime.utcnow().isoformat()
    }
]

# Pharmacy products - prices in GEL (₾)
pharmacy_products_data = [
    # Pain Relief
    {"name": {"en": "Paracetamol 500mg", "tr": "Parasetamol 500mg", "ka": "პარაცეტამოლი", "ru": "Парацетамол"}, "price": 3.5, "image": "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&h=150&fit=crop", "category": "pain_relief", "description": "Pain and fever relief", "requires_prescription": False},
    {"name": {"en": "Ibuprofen 400mg", "tr": "İbuprofen 400mg", "ka": "იბუპროფენი", "ru": "Ибупрофен"}, "price": 5.0, "image": "https://images.unsplash.com/photo-1550572017-edd951b55104?w=200&h=150&fit=crop", "category": "pain_relief", "description": "Anti-inflammatory", "requires_prescription": False},
    {"name": {"en": "Aspirin", "tr": "Aspirin", "ka": "ასპირინი", "ru": "Аспирин"}, "price": 4.0, "image": "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=200&h=150&fit=crop", "category": "pain_relief", "description": "Pain relief tablets", "requires_prescription": False},
    # Cold & Flu
    {"name": {"en": "Cold Medicine", "tr": "Grip İlacı", "ka": "გრიპის წამალი", "ru": "Лекарство от простуды"}, "price": 12.0, "image": "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=200&h=150&fit=crop", "category": "cold_flu", "description": "Multi-symptom relief", "requires_prescription": False},
    {"name": {"en": "Throat Lozenges", "tr": "Boğaz Pastili", "ka": "ყელის ტაბლეტი", "ru": "Таблетки для горла"}, "price": 6.0, "image": "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=200&h=150&fit=crop", "category": "cold_flu", "description": "Sore throat relief", "requires_prescription": False},
    {"name": {"en": "Nasal Spray", "tr": "Burun Spreyi", "ka": "ცხვირის სპრეი", "ru": "Спрей для носа"}, "price": 8.0, "image": "https://images.unsplash.com/photo-1583947581924-860bda6a26df?w=200&h=150&fit=crop", "category": "cold_flu", "description": "Nasal congestion relief", "requires_prescription": False},
    # Vitamins
    {"name": {"en": "Vitamin C 1000mg", "tr": "C Vitamini 1000mg", "ka": "ვიტამინი C", "ru": "Витамин С"}, "price": 15.0, "image": "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=200&h=150&fit=crop", "category": "vitamins", "description": "Immune support", "requires_prescription": False},
    {"name": {"en": "Vitamin D3", "tr": "D3 Vitamini", "ka": "ვიტამინი D3", "ru": "Витамин D3"}, "price": 18.0, "image": "https://images.unsplash.com/photo-1556227702-d1e4e7b5c232?w=200&h=150&fit=crop", "category": "vitamins", "description": "Bone health support", "requires_prescription": False},
    {"name": {"en": "Multivitamins", "tr": "Multivitamin", "ka": "მულტივიტამინი", "ru": "Мультивитамины"}, "price": 25.0, "image": "https://images.unsplash.com/photo-1577401239170-897942555fb3?w=200&h=150&fit=crop", "category": "vitamins", "description": "Daily nutrition", "requires_prescription": False},
    {"name": {"en": "Omega-3", "tr": "Omega-3", "ka": "ომეგა-3", "ru": "Омега-3"}, "price": 30.0, "image": "https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=200&h=150&fit=crop", "category": "vitamins", "description": "Heart & brain health", "requires_prescription": False},
    # First Aid
    {"name": {"en": "Bandages", "tr": "Bandaj", "ka": "ბინტი", "ru": "Бинты"}, "price": 5.0, "image": "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=200&h=150&fit=crop", "category": "first_aid", "description": "Sterile bandages", "requires_prescription": False},
    {"name": {"en": "Antiseptic", "tr": "Antiseptik", "ka": "ანტისეპტიკი", "ru": "Антисептик"}, "price": 7.0, "image": "https://images.unsplash.com/photo-1584362917165-526a968579e8?w=200&h=150&fit=crop", "category": "first_aid", "description": "Wound disinfectant", "requires_prescription": False},
    {"name": {"en": "Plasters", "tr": "Yara Bandı", "ka": "პლასტირი", "ru": "Пластырь"}, "price": 4.0, "image": "https://images.unsplash.com/photo-1603807008857-ad66b70431aa?w=200&h=150&fit=crop", "category": "first_aid", "description": "Adhesive bandages", "requires_prescription": False},
    # Skincare
    {"name": {"en": "Moisturizer", "tr": "Nemlendirici", "ka": "დამატენიანებელი", "ru": "Увлажняющий крем"}, "price": 20.0, "image": "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&h=150&fit=crop", "category": "skincare", "description": "Daily moisturizer", "requires_prescription": False},
    {"name": {"en": "Sunscreen SPF50", "tr": "Güneş Kremi SPF50", "ka": "მზისგან დამცავი", "ru": "Солнцезащитный крем"}, "price": 25.0, "image": "https://images.unsplash.com/photo-1556227702-d1e4e7b5c232?w=200&h=150&fit=crop", "category": "skincare", "description": "UV protection", "requires_prescription": False},
    {"name": {"en": "Lip Balm", "tr": "Dudak Nemlendiricisi", "ka": "ტუჩის ბალზამი", "ru": "Бальзам для губ"}, "price": 6.0, "image": "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=200&h=150&fit=crop", "category": "skincare", "description": "Lip moisturizer", "requires_prescription": False},
    # Digestive
    {"name": {"en": "Antacid", "tr": "Antiasit", "ka": "ანტაციდი", "ru": "Антацид"}, "price": 8.0, "image": "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&h=150&fit=crop", "category": "digestive", "description": "Heartburn relief", "requires_prescription": False},
    {"name": {"en": "Probiotics", "tr": "Probiyotik", "ka": "პრობიოტიკი", "ru": "Пробиотик"}, "price": 22.0, "image": "https://images.unsplash.com/photo-1556909114-44e3e70034e2?w=200&h=150&fit=crop", "category": "digestive", "description": "Gut health", "requires_prescription": False},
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
    await db.grocery_stores.delete_many({})
    await db.grocery_products.delete_many({})
    await db.pharmacies.delete_many({})
    await db.pharmacy_products.delete_many({})
    
    print("Seeding restaurants (prices in GEL ₾)...")
    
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
                "category": item["category"],
                "is_available": True,
                "created_at": datetime.utcnow().isoformat()
            }
            await db.menu_items.insert_one(menu_item)
    
    print(f"\nSeeded {len(restaurants_data)} restaurants with menu items!")
    
    print("\nSeeding vehicles (prices in GEL ₾)...")
    
    for vehicle in vehicles_data:
        await db.vehicles.insert_one(vehicle)
        print(f"  Added: {vehicle['name']} ({vehicle['type']})")
    
    print(f"\nSeeded {len(vehicles_data)} vehicles!")
    
    print("\nSeeding grocery stores...")
    
    for store in grocery_stores_data:
        await db.grocery_stores.insert_one(store)
        print(f"  Added: {store['name']}")
        
        # Add products to each store
        for product in grocery_products_data:
            product_doc = {
                "id": str(uuid.uuid4()),
                "store_id": store["id"],
                **product,
                "is_available": True,
                "created_at": datetime.utcnow().isoformat()
            }
            await db.grocery_products.insert_one(product_doc)
    
    print(f"\nSeeded {len(grocery_stores_data)} grocery stores with {len(grocery_products_data)} products each!")
    
    print("\nSeeding pharmacies...")
    
    for pharmacy in pharmacies_data:
        await db.pharmacies.insert_one(pharmacy)
        print(f"  Added: {pharmacy['name']}")
        
        # Add products to each pharmacy
        for product in pharmacy_products_data:
            product_doc = {
                "id": str(uuid.uuid4()),
                "store_id": pharmacy["id"],
                **product,
                "is_available": True,
                "created_at": datetime.utcnow().isoformat()
            }
            await db.pharmacy_products.insert_one(product_doc)
    
    print(f"\nSeeded {len(pharmacies_data)} pharmacies with {len(pharmacy_products_data)} products each!")
    
    # Seed test accounts
    print("\nSeeding test accounts...")
    
    # Import password hashing
    import sys
    sys.path.append('/app/backend')
    from auth import hash_password
    
    # Create test user
    test_user = {
        "id": str(uuid.uuid4()),
        "email": "test@motana.com",
        "hashed_password": hash_password("test1234"),
        "name": "Test User",
        "phone": "+995555123456",
        "google_id": None,
        "avatar_url": None,
        "preferred_language": "en",
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": "test@motana.com"})
    if not existing_user:
        await db.users.insert_one(test_user)
        print(f"  Added test user: test@motana.com / test1234")
    else:
        print(f"  Test user already exists")
    
    # Get first restaurant ID for admin
    first_restaurant = await db.restaurants.find_one({}, {"id": 1})
    restaurant_id = first_restaurant["id"] if first_restaurant else str(uuid.uuid4())
    
    # Create test courier
    test_courier = {
        "id": str(uuid.uuid4()),
        "email": "courier@motana.com",
        "hashed_password": hash_password("courier1234"),
        "name": "Giorgi Kuryeri",
        "phone": "+995555111222",
        "vehicle_type": "motorcycle",
        "status": "offline",
        "current_latitude": 41.6168,
        "current_longitude": 41.6367,
        "total_deliveries": 156,
        "total_earnings": 2450.0,
        "rating": 4.8,
        "is_verified": True,
        "created_at": datetime.utcnow().isoformat()
    }
    
    # Check if courier exists
    existing_courier = await db.couriers.find_one({"email": "courier@motana.com"})
    if not existing_courier:
        await db.couriers.insert_one(test_courier)
        print(f"  Added test courier: courier@motana.com / courier1234")
    else:
        print(f"  Test courier already exists")
    
    # Create test restaurant admin
    test_admin = {
        "id": str(uuid.uuid4()),
        "email": "admin@restaurant.com",
        "hashed_password": hash_password("admin1234"),
        "name": "Restaurant Manager",
        "phone": "+995555333444",
        "restaurant_id": restaurant_id,
        "role": "admin",
        "is_active": True,
        "created_at": datetime.utcnow().isoformat()
    }
    
    # Check if admin exists
    existing_admin = await db.restaurant_admins.find_one({"email": "admin@restaurant.com"})
    if not existing_admin:
        await db.restaurant_admins.insert_one(test_admin)
        print(f"  Added test restaurant admin: admin@restaurant.com / admin1234")
    else:
        print(f"  Test restaurant admin already exists")
    
    # Create super admin
    super_admin = {
        "id": str(uuid.uuid4()),
        "email": "superadmin@motana.com",
        "hashed_password": hash_password("super1234"),
        "name": "Super Admin",
        "role": "super_admin",
        "created_at": datetime.utcnow().isoformat()
    }
    
    existing_super = await db.super_admins.find_one({"email": "superadmin@motana.com"})
    if not existing_super:
        await db.super_admins.insert_one(super_admin)
        print(f"  Added super admin: superadmin@motana.com / super1234")
    else:
        print(f"  Super admin already exists")
    
    # Make existing test courier approved
    await db.couriers.update_one(
        {"email": "courier@motana.com"},
        {"$set": {"is_approved": True, "approval_status": "approved"}}
    )
    
    print("\n" + "="*60)
    print("✅ Database seeding complete! All prices are in Georgian Lari (₾)")
    print("="*60)
    print("\nTest Credentials:")
    print("  User:             test@motana.com / test1234")
    print("  Courier:          courier@motana.com / courier1234")
    print("  Restaurant Admin: admin@restaurant.com / admin1234")
    print("  Super Admin:      superadmin@motana.com / super1234")
    print("="*60)
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
