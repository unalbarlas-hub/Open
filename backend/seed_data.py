import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")
DB_NAME = os.getenv("DB_NAME", "atlas_yazilim")

async def seed_database():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    # Check if already seeded
    solution_count = await db.solutions.count_documents({})
    if solution_count > 0:
        print("Database already seeded")
        return
    
    # Seed Solutions
    solutions = [
        {
            "slug": "netbus",
            "title_tr": "NetBus Biletleme Platformu",
            "title_en": "NetBus Ticketing Platform",
            "description_tr": "Otobüs firmaları, acenteler ve online kanallar için uçtan uca biletleme altyapısı. Dinamik fiyatlama, koltuk yönetimi, kampanya ve sadakat programlarını tek panelden yönetin.",
            "description_en": "End-to-end ticketing infrastructure for bus companies, agencies and online channels. Manage dynamic pricing, seat management, campaigns and loyalty programs from a single panel.",
            "features_tr": [
                "Dinamik fiyatlama ve koltuk yönetimi",
                "Çoklu kanal satış desteği",
                "Kampanya ve sadakat programı",
                "Gerçek zamanlı raporlama",
                "POS ve online ödeme entegrasyonu"
            ],
            "features_en": [
                "Dynamic pricing and seat management",
                "Multi-channel sales support",
                "Campaign and loyalty program",
                "Real-time reporting",
                "POS and online payment integration"
            ],
            "benefits_tr": [
                "Operasyonel verimliliği artırır",
                "Müşteri memnuniyetini yükseltir",
                "Gelir optimizasyonu sağlar"
            ],
            "benefits_en": [
                "Increases operational efficiency",
                "Enhances customer satisfaction",
                "Provides revenue optimization"
            ],
            "sectors_tr": ["Otobüs Firmaları", "Acenteler", "Online Satış"],
            "sectors_en": ["Bus Companies", "Agencies", "Online Sales"],
            "icon": "Bus",
            "order": 1,
            "published": True
        },
        {
            "slug": "a-bilet",
            "title_tr": "A-Bilet Akıllı Platform",
            "title_en": "A-Bilet Smart Platform",
            "description_tr": "Ulaşım, etkinlik ve servis hizmetlerini tek çatı altında birleştiren, çoklu taşıyıcı destekli yeni nesil biletleme deneyimi. Hem firmalara hem son kullanıcılara hızlı ve akıllı arayüzler sunar.",
            "description_en": "Next-generation ticketing experience that combines transportation, event and service services under one roof with multi-carrier support. Offers fast and smart interfaces to both companies and end users.",
            "features_tr": [
                "Çoklu taşıyıcı entegrasyonu",
                "Mobil uygulama ve web arayüzü",
                "Akıllı arama ve filtreleme",
                "Anında bildirimler",
                "Dijital bilet ve QR kod"
            ],
            "features_en": [
                "Multi-carrier integration",
                "Mobile app and web interface",
                "Smart search and filtering",
                "Instant notifications",
                "Digital ticket and QR code"
            ],
            "benefits_tr": [
                "Kullanıcı deneyimini iyileştirir",
                "Satış kanallarını genişletir",
                "Dijital dönüşümü hızlandırır"
            ],
            "benefits_en": [
                "Improves user experience",
                "Expands sales channels",
                "Accelerates digital transformation"
            ],
            "sectors_tr": ["Ulaşım", "Etkinlik", "Servis"],
            "sectors_en": ["Transportation", "Events", "Services"],
            "icon": "Smartphone",
            "order": 2,
            "published": True
        },
        {
            "slug": "arac-takip",
            "title_tr": "Atlas Araç Takip Sistemi",
            "title_en": "Atlas Vehicle Tracking System",
            "description_tr": "Gerçek zamanlı araç takibi, rota optimizasyonu, hız ve güvenlik raporları. Filonuzu harita üzerinden izleyin, maliyetlerinizi düşürün.",
            "description_en": "Real-time vehicle tracking, route optimization, speed and safety reports. Monitor your fleet on the map, reduce your costs.",
            "features_tr": [
                "Gerçek zamanlı konum takibi",
                "Rota optimizasyonu",
                "Hız ve güvenlik alarmları",
                "Yakıt tüketim raporları",
                "Bakım ve servis takibi"
            ],
            "features_en": [
                "Real-time location tracking",
                "Route optimization",
                "Speed and safety alarms",
                "Fuel consumption reports",
                "Maintenance and service tracking"
            ],
            "benefits_tr": [
                "Operasyon maliyetlerini azaltır",
                "Güvenliği artırır",
                "Verimliliği yükseltir"
            ],
            "benefits_en": [
                "Reduces operational costs",
                "Increases safety",
                "Enhances efficiency"
            ],
            "sectors_tr": ["Lojistik", "Taşımacılık", "Filo Yönetimi"],
            "sectors_en": ["Logistics", "Transportation", "Fleet Management"],
            "icon": "Navigation",
            "order": 3,
            "published": True
        },
        {
            "slug": "crm-erp",
            "title_tr": "CRM & ERP Çözümleri",
            "title_en": "CRM & ERP Solutions",
            "description_tr": "Müşteri ilişkileri yönetimi, saha operasyonları, muhasebe ve bordro süreçlerini entegre eden modüler bir yapı. Ulaşım sektörü başta olmak üzere farklı dikeylere uyarlanabilen esnek bir altyapı.",
            "description_en": "Modular structure integrating customer relationship management, field operations, accounting and payroll processes. Flexible infrastructure adaptable to different verticals, especially the transportation sector.",
            "features_tr": [
                "Müşteri ilişkileri yönetimi (CRM)",
                "Kurumsal kaynak planlaması (ERP)",
                "Muhasebe ve finans modülü",
                "İnsan kaynakları ve bordro",
                "Saha operasyonları yönetimi"
            ],
            "features_en": [
                "Customer relationship management (CRM)",
                "Enterprise resource planning (ERP)",
                "Accounting and finance module",
                "Human resources and payroll",
                "Field operations management"
            ],
            "benefits_tr": [
                "İş süreçlerini birleştirir",
                "Veri bütünlüğü sağlar",
                "Karar verme sürecini hızlandırır"
            ],
            "benefits_en": [
                "Unifies business processes",
                "Ensures data integrity",
                "Accelerates decision-making"
            ],
            "sectors_tr": ["Kurumsal", "Taşımacılık", "Hizmet"],
            "sectors_en": ["Corporate", "Transportation", "Services"],
            "icon": "Building",
            "order": 4,
            "published": True
        },
        {
            "slug": "tahsilat",
            "title_tr": "Tahsilat & Finansal Entegrasyon",
            "title_en": "Collection & Financial Integration",
            "description_tr": "Bankalar, sanal POS, akaryakıt istasyonları ve saha tahsilat noktaları arasında kesintisiz veri akışı. Komisyon yönetimi, raporlama ve ödeme planlarını tek panelden yönetin.",
            "description_en": "Seamless data flow between banks, virtual POS, gas stations and field collection points. Manage commission management, reporting and payment plans from a single panel.",
            "features_tr": [
                "Sanal POS entegrasyonu",
                "Banka ve finans kuruluşları entegrasyonu",
                "Komisyon yönetimi",
                "Otomatik mutabakat",
                "Detaylı finansal raporlar"
            ],
            "features_en": [
                "Virtual POS integration",
                "Bank and financial institution integration",
                "Commission management",
                "Automatic reconciliation",
                "Detailed financial reports"
            ],
            "benefits_tr": [
                "Ödeme süreçlerini hızlandırır",
                "Hata oranını azaltır",
                "Finansal şeffaflık sağlar"
            ],
            "benefits_en": [
                "Accelerates payment processes",
                "Reduces error rate",
                "Provides financial transparency"
            ],
            "sectors_tr": ["Finans", "Perakende", "Taşımacılık"],
            "sectors_en": ["Finance", "Retail", "Transportation"],
            "icon": "CreditCard",
            "order": 5,
            "published": True
        },
        {
            "slug": "ozel-yazilim",
            "title_tr": "Özel Yazılım Geliştirme",
            "title_en": "Custom Software Development",
            "description_tr": "Kurumsal ihtiyaçlarınıza özel web, mobil ve masaüstü uygulamalar geliştiriyoruz. Mevcut sistemlerinizi Atlas altyapısı ile entegre ederek operasyonlarınızı sadeleştiriyoruz.",
            "description_en": "We develop custom web, mobile and desktop applications for your corporate needs. We simplify your operations by integrating your existing systems with Atlas infrastructure.",
            "features_tr": [
                "Web, mobil ve masaüstü uygulama geliştirme",
                "API ve sistem entegrasyonları",
                "Bulut tabanlı çözümler",
                "Danışmanlık ve destek",
                "Sürekli geliştirme ve bakım"
            ],
            "features_en": [
                "Web, mobile and desktop application development",
                "API and system integrations",
                "Cloud-based solutions",
                "Consulting and support",
                "Continuous development and maintenance"
            ],
            "benefits_tr": [
                "İhtiyaca özel çözümler",
                "Hızlı adaptasyon",
                "Teknoloji bağımsızlığı"
            ],
            "benefits_en": [
                "Custom solutions",
                "Rapid adaptation",
                "Technology independence"
            ],
            "sectors_tr": ["Tüm Sektörler"],
            "sectors_en": ["All Sectors"],
            "icon": "Code",
            "order": 6,
            "published": True
        }
    ]
    
    await db.solutions.insert_many(solutions)
    print(f"Inserted {len(solutions)} solutions")
    
    # Seed Sectors
    sectors = [
        {
            "slug": "tasimacilik",
            "title_tr": "Karayolu Yolcu Taşımacılığı",
            "title_en": "Road Passenger Transportation",
            "description_tr": "Otobüs firmaları ve taşımacılar için eksiksiz dijital çözümler",
            "description_en": "Complete digital solutions for bus companies and carriers",
            "problems_tr": [
                "Manuel biletleme süreçleri",
                "Koltuk yönetimi zorlukları",
                "Çoklu kanal koordinasyonu",
                "Raporlama eksiklikleri"
            ],
            "problems_en": [
                "Manual ticketing processes",
                "Seat management difficulties",
                "Multi-channel coordination",
                "Reporting deficiencies"
            ],
            "solutions_tr": [
                "NetBus ile otomatik biletleme",
                "Gerçek zamanlı koltuk yönetimi",
                "Tüm kanalları tek noktadan kontrol",
                "Detaylı analitik ve raporlar"
            ],
            "solutions_en": [
                "Automatic ticketing with NetBus",
                "Real-time seat management",
                "Control all channels from one point",
                "Detailed analytics and reports"
            ],
            "icon": "Bus",
            "order": 1,
            "published": True
        },
        {
            "slug": "acenteler",
            "title_tr": "Acenteler & Bayiler",
            "title_en": "Agencies & Dealers",
            "description_tr": "Acente ve bayiler için entegre satış ve yönetim sistemi",
            "description_en": "Integrated sales and management system for agencies and dealers",
            "problems_tr": [
                "Firma entegrasyonu zorlukları",
                "Komisyon takibi",
                "Stok yönetimi",
                "Müşteri takibi"
            ],
            "problems_en": [
                "Company integration difficulties",
                "Commission tracking",
                "Inventory management",
                "Customer tracking"
            ],
            "solutions_tr": [
                "Çoklu firma entegrasyonu",
                "Otomatik komisyon hesaplama",
                "Gerçek zamanlı stok görünürlüğü",
                "CRM entegrasyonu"
            ],
            "solutions_en": [
                "Multi-company integration",
                "Automatic commission calculation",
                "Real-time inventory visibility",
                "CRM integration"
            ],
            "icon": "Store",
            "order": 2,
            "published": True
        },
        {
            "slug": "akaryakit",
            "title_tr": "Akaryakıt İstasyonları",
            "title_en": "Gas Stations",
            "description_tr": "Akaryakıt istasyonları ve yol tesisleri için entegre çözümler",
            "description_en": "Integrated solutions for gas stations and road facilities",
            "problems_tr": [
                "Bilet satış entegrasyonu",
                "Ödeme sistemi karmaşıklığı",
                "Stok ve finansal takip",
                "Raporlama"
            ],
            "problems_en": [
                "Ticket sales integration",
                "Payment system complexity",
                "Inventory and financial tracking",
                "Reporting"
            ],
            "solutions_tr": [
                "NetBus entegrasyonu",
                "Entegre ödeme sistemleri",
                "Otomatik stok ve muhasebe",
                "Anlık raporlar"
            ],
            "solutions_en": [
                "NetBus integration",
                "Integrated payment systems",
                "Automatic inventory and accounting",
                "Instant reports"
            ],
            "icon": "Fuel",
            "order": 3,
            "published": True
        },
        {
            "slug": "sigorta",
            "title_tr": "Sigorta & Mikro Sigorta",
            "title_en": "Insurance & Micro Insurance",
            "description_tr": "Yolcu sigortaları ve mikro sigorta modelleri",
            "description_en": "Passenger insurance and micro insurance models",
            "problems_tr": [
                "Yolcu sigorta entegrasyonu",
                "Poliçe yönetimi",
                "Hasar takibi",
                "Raporlama"
            ],
            "problems_en": [
                "Passenger insurance integration",
                "Policy management",
                "Claim tracking",
                "Reporting"
            ],
            "solutions_tr": [
                "Otomatik sigorta entegrasyonu",
                "Dijital poliçe yönetimi",
                "Hasar takip sistemi",
                "Detaylı raporlar"
            ],
            "solutions_en": [
                "Automatic insurance integration",
                "Digital policy management",
                "Claim tracking system",
                "Detailed reports"
            ],
            "icon": "Shield",
            "order": 4,
            "published": True
        },
        {
            "slug": "restoran",
            "title_tr": "Cafe & Restoran",
            "title_en": "Cafe & Restaurant",
            "description_tr": "Restoran, cafe ve otomat yönetim sistemleri",
            "description_en": "Restaurant, cafe and vending machine management systems",
            "problems_tr": [
                "Sipariş yönetimi",
                "Stok kontrolü",
                "Kasa ve ödeme",
                "Müşteri takibi"
            ],
            "problems_en": [
                "Order management",
                "Inventory control",
                "Cash register and payment",
                "Customer tracking"
            ],
            "solutions_tr": [
                "Dijital sipariş sistemi",
                "Otomatik stok yönetimi",
                "Entegre ödeme sistemleri",
                "Sadakat programları"
            ],
            "solutions_en": [
                "Digital ordering system",
                "Automatic inventory management",
                "Integrated payment systems",
                "Loyalty programs"
            ],
            "icon": "Coffee",
            "order": 5,
            "published": True
        },
        {
            "slug": "diger",
            "title_tr": "Diğer Sektörler",
            "title_en": "Other Sectors",
            "description_tr": "Tüm sektörler için özelleştirilebilir çözümler",
            "description_en": "Customizable solutions for all sectors",
            "problems_tr": [
                "Sektöre özel ihtiyaçlar",
                "Entegrasyon zorlukları",
                "Eski sistemlerle uyum",
                "Ölçeklenebilirlik"
            ],
            "problems_en": [
                "Sector-specific needs",
                "Integration challenges",
                "Compatibility with legacy systems",
                "Scalability"
            ],
            "solutions_tr": [
                "Özel yazılım geliştirme",
                "API entegrasyonları",
                "Sistem modernizasyonu",
                "Bulut altyapısı"
            ],
            "solutions_en": [
                "Custom software development",
                "API integrations",
                "System modernization",
                "Cloud infrastructure"
            ],
            "icon": "Layers",
            "order": 6,
            "published": True
        }
    ]
    
    await db.sectors.insert_many(sectors)
    print(f"Inserted {len(sectors)} sectors")
    
    # Seed References (placeholder logos)
    references = [
        {"name": "Firma A", "logo_url": "/placeholder-logo.png", "website": "https://example.com", "order": 1, "published": True},
        {"name": "Firma B", "logo_url": "/placeholder-logo.png", "website": "https://example.com", "order": 2, "published": True},
        {"name": "Firma C", "logo_url": "/placeholder-logo.png", "website": "https://example.com", "order": 3, "published": True},
        {"name": "Firma D", "logo_url": "/placeholder-logo.png", "website": "https://example.com", "order": 4, "published": True},
        {"name": "Firma E", "logo_url": "/placeholder-logo.png", "website": "https://example.com", "order": 5, "published": True},
        {"name": "Firma F", "logo_url": "/placeholder-logo.png", "website": "https://example.com", "order": 6, "published": True},
    ]
    
    await db.references.insert_many(references)
    print(f"Inserted {len(references)} references")
    
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    asyncio.run(seed_database())
