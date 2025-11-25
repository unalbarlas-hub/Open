import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")
DB_NAME = os.getenv("DB_NAME", "atlas_yazilim")

async def add_parking_solution():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    # Plaka Tanıma ve Otopark Yönetim Çözümü
    parking_solution = {
        "slug": "plaka-tanima-otopark",
        "title_tr": "Plaka Tanıma ve Otopark Yönetim Sistemi",
        "title_en": "License Plate Recognition and Parking Management System",
        "description_tr": "Yapay zeka destekli plaka tanıma sistemi ile otoparkınızı akıllı hale getirin. Otomatik giriş-çıkış, ödeme, rezervasyon ve kapsamlı raporlama özellikleriyle otopark işletmenizin verimliliğini artırın. Alışveriş merkezleri, havalimanları, iş merkezleri ve rezidanslar için ideal çözüm.",
        "description_en": "Transform your parking facility with AI-powered license plate recognition system. Increase efficiency with automatic entry-exit, payment, reservation and comprehensive reporting features. Ideal solution for shopping malls, airports, business centers and residences.",
        "features_tr": [
            "Yapay zeka tabanlı plaka tanıma (LPR/ANPR) - %99.5 doğruluk oranı",
            "Otomatik bariyer kontrolü ve giriş-çıkış yönetimi",
            "Çoklu ödeme seçenekleri (nakit, kredi kartı, mobil ödeme, abonelik)",
            "Online rezervasyon sistemi ve mobil uygulama",
            "Araç sayma ve doluluk takibi (real-time)",
            "Abone yönetimi ve aylık paket sistemleri",
            "Misafir plaka tanımlama ve geçici izinler",
            "Kara liste yönetimi ve güvenlik alarmları",
            "Detaylı raporlama: Gelir, doluluk, park süreleri, müşteri analizi",
            "Video kayıt ve arşivleme (7/24)",
            "Çoklu otopark lokasyonu merkezi yönetim",
            "SMS ve e-posta bildirimleri",
            "Dinamik fiyatlandırma (zaman bazlı, etkinlik bazlı)",
            "Entegrasyon: Muhasebe, ERP, bina yönetim sistemleri"
        ],
        "features_en": [
            "AI-based license plate recognition (LPR/ANPR) - 99.5% accuracy",
            "Automatic barrier control and entry-exit management",
            "Multiple payment options (cash, credit card, mobile payment, subscription)",
            "Online reservation system and mobile application",
            "Vehicle counting and occupancy tracking (real-time)",
            "Subscriber management and monthly package systems",
            "Guest plate identification and temporary permits",
            "Blacklist management and security alarms",
            "Detailed reporting: Revenue, occupancy, parking duration, customer analysis",
            "Video recording and archiving (24/7)",
            "Multi-location parking central management",
            "SMS and email notifications",
            "Dynamic pricing (time-based, event-based)",
            "Integration: Accounting, ERP, building management systems"
        ],
        "benefits_tr": [
            "Operasyon maliyetlerinde %60'a varan azalma",
            "İnsan hatasını minimize eder, doğruluğu artırır",
            "Müşteri memnuniyetini artırır (hızlı giriş-çıkış)",
            "Gelir kaybını önler (otomatik faturalandırma)",
            "Güvenliği artırır (kara liste, kayıt sistemi)",
            "Kapasite kullanımını optimize eder",
            "Çevre dostu: Karbon ayak izini azaltır (daha az bekleme süresi)",
            "Yatırım geri dönüşü 12-18 ay",
            "Ölçeklenebilir yapı: 10'dan 10.000+ park yerine kadar"
        ],
        "benefits_en": [
            "Up to 60% reduction in operational costs",
            "Minimizes human error, increases accuracy",
            "Increases customer satisfaction (fast entry-exit)",
            "Prevents revenue loss (automatic billing)",
            "Enhances security (blacklist, recording system)",
            "Optimizes capacity utilization",
            "Eco-friendly: Reduces carbon footprint (less waiting time)",
            "ROI in 12-18 months",
            "Scalable architecture: from 10 to 10,000+ parking spaces"
        ],
        "sectors_tr": [
            "Alışveriş Merkezleri (AVM)",
            "Havalimanları",
            "İş Merkezleri ve Plaza",
            "Hastaneler",
            "Üniversiteler ve Kampüsler",
            "Rezidanslar ve Siteler",
            "Stadyumlar ve Etkinlik Alanları",
            "Oteller",
            "Belediyeler (Açık Otopark)",
            "Valet Park Hizmetleri"
        ],
        "sectors_en": [
            "Shopping Malls",
            "Airports",
            "Business Centers and Plazas",
            "Hospitals",
            "Universities and Campuses",
            "Residences and Complexes",
            "Stadiums and Event Venues",
            "Hotels",
            "Municipalities (Open Parking)",
            "Valet Parking Services"
        ],
        "icon": "Car",
        "order": 7,
        "published": True
    }
    
    # Check if already exists
    existing = await db.solutions.find_one({"slug": "plaka-tanima-otopark"})
    if existing:
        print("Plaka tanıma çözümü zaten mevcut, güncelleniyor...")
        await db.solutions.update_one(
            {"slug": "plaka-tanima-otopark"},
            {"$set": parking_solution}
        )
        print("✅ Güncelleme tamamlandı!")
    else:
        await db.solutions.insert_one(parking_solution)
        print("✅ Plaka tanıma ve otopark yönetim çözümü eklendi!")
    
    # Yeni sektör de ekleyelim
    parking_sector = {
        "slug": "otopark-isletmeleri",
        "title_tr": "Otopark İşletmeleri",
        "title_en": "Parking Facility Operators",
        "description_tr": "Modern otopark yönetim teknolojileri ile işletmenizi dijitalleştirin",
        "description_en": "Digitalize your business with modern parking management technologies",
        "problems_tr": [
            "Manuel giriş-çıkış işlemleri zaman kaybına neden oluyor",
            "Plaka kayıt hatası ve gelir kaybı",
            "Kapasite kullanım verimsizliği",
            "Güvenlik eksiklikleri",
            "Ödeme tahsilatında sorunlar",
            "Müşteri şikayetleri (kuyruk, yavaş işlem)"
        ],
        "problems_en": [
            "Manual entry-exit operations cause time loss",
            "License plate recording errors and revenue loss",
            "Capacity utilization inefficiency",
            "Security deficiencies",
            "Payment collection problems",
            "Customer complaints (queues, slow processing)"
        ],
        "solutions_tr": [
            "Yapay zeka destekli otomatik plaka tanıma sistemi",
            "Gerçek zamanlı doluluk takibi ve yönlendirme",
            "Çoklu ödeme entegrasyonu (temassız, mobil)",
            "Abone ve ziyaretçi yönetimi",
            "7/24 video kayıt ve güvenlik",
            "Merkezi yönetim ve detaylı raporlama",
            "Mobil uygulama ile rezervasyon",
            "Dinamik fiyatlandırma optimizasyonu"
        ],
        "solutions_en": [
            "AI-powered automatic license plate recognition system",
            "Real-time occupancy tracking and guidance",
            "Multiple payment integration (contactless, mobile)",
            "Subscriber and visitor management",
            "24/7 video recording and security",
            "Central management and detailed reporting",
            "Mobile app reservation",
            "Dynamic pricing optimization"
        ],
        "icon": "ParkingCircle",
        "order": 7,
        "published": True
    }
    
    existing_sector = await db.sectors.find_one({"slug": "otopark-isletmeleri"})
    if existing_sector:
        print("Otopark sektörü zaten mevcut, güncelleniyor...")
        await db.sectors.update_one(
            {"slug": "otopark-isletmeleri"},
            {"$set": parking_sector}
        )
        print("✅ Sektör güncelleme tamamlandı!")
    else:
        await db.sectors.insert_one(parking_sector)
        print("✅ Otopark sektörü eklendi!")
    
    print("\n🎯 AdWords için optimize edilmiş içerikler hazır!")
    print("📊 SEO Keywords: plaka tanıma, otopark yönetim sistemi, ANPR, LPR, akıllı otopark")
    print("🚗 7. çözüm ve 7. sektör olarak eklendi")

if __name__ == "__main__":
    asyncio.run(add_parking_solution())
