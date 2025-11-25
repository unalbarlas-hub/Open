# Atlas Yazılım Kurumsal Web Sitesi — Uygulama Planı (FARM Stack)

Problem: Atlas Yazılım ve Bilişim Hizmetleri A.Ş. için modern, çok dilli (TR/EN), admin panelli ve e‑posta entegrasyonlu kurumsal web sitesi.

Renkler: #203A5F, #7C8288, #F4F7FB, #00B4FF • Tipografi: Poppins/Montserrat (başlık), Inter/Open Sans (gövde)
URL: https://atlas-software.preview.emergentagent.com

## 1) Objectives (Hedefler)
- Modern, hızlı, responsive kurumsal web sitesi (TR/EN)
- İçerik yönetimi için admin paneli (JWT tabanlı auth)
- İletişim formu: MongoDB kaydı + e‑posta bildirimi (iletisim@atlasyazilim.com.tr)
- SEO dostu sayfa yapıları ve meta başlık/açıklamalar
- Teknopark adresi + harita alanı
- Atlas logosuna modern dokunuş (SVG)

## 2) Development Phases

### Phase 1 — Core POC (Zor Kısım İzolasyon Testi: E‑posta Entegrasyonu)
Karar: Bu proje, harici e‑posta sağlayıcısı (SendGrid/SMTP) içerdiği için POC zorunludur.

Scope:
- Entegrasyon Playbook: SendGrid (öncelik) → Alternatif: SMTP
- Tek komutla çalışan POC script: tests/test_core.py
  - test_send_email(): .env’den anahtarları okuyup iletisim@atlasyazilim.com.tr adresine test e‑postası gönderir; mesaj ID’yi yazdırır
  - test_mongo_contact_crud(): MONGO_URL ile örnek iletişim kaydı ekle/oku/sil
  - test_jwt(): SECRET_KEY ile örnek JWT üret/doğrula (admin akışı için temel doğrulama)
- Çevre değişkenleri: SENDGRID_API_KEY (veya SMTP_HOST/PORT/USER/PASS), EMAIL_FROM, EMAIL_TO

Uygulama Adımları:
1) Integration Playbook çağrısı: “SendGrid Email API (FastAPI) — VERIFIED” (gerekirse SMTP fallback)
2) .env yapılandırması (sadece yeni anahtarlar, mevcut REACT_APP_BACKEND_URL ve MONGO_URL’e dokunma)
3) tests/test_core.py yazarak 3 fonksiyonu tek dosyada uygula
4) Script’i çalıştır → Hataları düzelt → Başarılı olana kadar tekrar et

User Stories (POC):
1. Admin olarak, tek komutla test e‑postası gönderebilmek istiyorum; başarı/başarısızlık net görünsün.
2. Geliştirici olarak, MongoDB’ye iletişim kaydı ekleyip okuyabildiğimi doğrulamak istiyorum.
3. Geliştirici olarak, .env’den anahtarların doğru okunduğunu ve yanlışsa anlamlı hata aldığımı görmek istiyorum.
4. Admin olarak, JWT üretilip doğrulandığını basit bir testle garanti etmek istiyorum.
5. Proje yöneticisi olarak, POC başarı kriterlerinin açık biçimde raporlandığını görmek istiyorum.

Exit Criteria (POC Başarı Kriterleri):
- Test e‑postası başarıyla iletilir (ID veya 202 Accepted)
- Mongo CRUD testi başarılı (insert/find/delete)
- JWT üretme/doğrulama başarılı

### Phase 2 — Uçtan Uca Uygulama Geliştirme - ✅ TAMAMLANDI
POC kullanıcı isteğiyle atlandı, direkt tam uygulama geliştirildi.

Backend (FastAPI, /api prefix, 0.0.0.0:8001):
- Genel: load_dotenv() en üstte; tüm endpoint’ler /api ile başlar
- Modeller (MongoDB):
  - admin_users (email, password_hash, roles, created_at)
  - site_settings (address_tr, address_en, phones, emails, socials, seo)
  - pages (key, locale, title, meta_desc, sections[...])
  - solutions (slug, content_tr, content_en, features, benefits, sectors, media)
  - sectors (slug, content_tr, content_en)
  - references (name, logo_url, url)
  - careers (title_tr/en, description_tr/en, dept, type, location, apply_email)
  - contacts (name, company, email, phone, topic, message, consent, created_at, handled)
- Auth (JWT): /api/auth/login, /api/auth/me
- İçerik CRUD (admin): /api/admin/(pages|solutions|sectors|references|careers|settings)
- İletişim: POST /api/contact (validasyon + Mongo’ya kaydet + e‑posta gönder)
- Sağlık: GET /api/healthz

Frontend (React + shadcn/ui + i18n):
- Layout: Header (logo + dil değiştirici) + Footer + Cookie banner
- Sayfalar: Anasayfa, Çözümler, Sektörel Çözümler, Teknolojiler, Hakkımızda, Kariyer, İletişim
- İçerikler: TR/EN i18n; içerik API’den gelir (locale bazlı)
- Hero, grid kartlar, mikro animasyonlar, responsive
- Admin Paneli: Login → Dashboard → CRUD formları (pages/solutions/sectors/references/careers/settings)
- İletişim Formu: tam validasyon + başarı/başarısızlık durumları + KVKK onayı
- Harita alanı: embed placeholder + adres metni (Teknopark)
- Logo: modernize edilmiş SVG (assets/logo-atlas.svg)

SEO & Performans:
- Her route için title/meta description
- Açık grafik tag’leri (temel)
- Görsel optimizasyonu ve lazy loading

Test & Stabilizasyon:
- testing_agent_v3 ile E2E: 
  - Navigasyon + dil değiştirme
  - İletişim formu gönderimi (API yanıtı ve UI durumları)
  - Admin login ve temel CRUD (ör. bir çözüm ekle → listede gör → sitede gör)
  - SEO tag’lerinin varlığı

User Stories (Uygulama):
1. Ziyaretçi olarak, TR/EN dilleri arasında tek tıkla geçiş yapmak istiyorum.
2. Ziyaretçi olarak, çözümleri kartlar halinde inceleyip detay sayfasına geçmek istiyorum.
3. Ziyaretçi olarak, iletişim formunu hatasız doldurup gönderdiğimde net başarı mesajı görmek istiyorum.
4. Ziyaretçi olarak, cookie bildirimini kapatıp tercihim hatırlansın istiyorum.
5. Ziyaretçi olarak, sayfaların hızlı yüklenmesini ve tutarlı bir tasarım görmeyi istiyorum.
6. Admin olarak, giriş yapıp (JWT) içerikleri TR/EN yönetmek istiyorum.
7. Admin olarak, referans logolarını ekleyip sıralamak istiyorum.
8. Admin olarak, kariyer ilanı ekleyip yayın/draft durumlarını yönetmek istiyorum.
9. Admin olarak, gelen iletişim kayıtlarını listede görüp “handled” işaretlemek istiyorum.
10. Admin olarak, Teknopark adresini ve sosyal linkleri güncelleyebilmek istiyorum.

Exit Criteria (Uygulama Başarı Kriterleri):
- Tüm sayfalar TR/EN kullanılabilir ve SEO meta’ları mevcut
- İletişim formu: Mongo kaydı + e‑posta bildirimi çalışır
- Admin paneliyle içerik CRUD eksiksiz
- testing_agent_v3 E2E senaryoları geçer

## 3) Next Actions (İlk Yapılacaklar)
- E‑posta sağlayıcı seçimi ve erişim bilgileri:
  - Tercih: SendGrid → Gerekli: SENDGRID_API_KEY, EMAIL_FROM
  - Alternatif: SMTP → SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM
- iletisim@atlasyazilim.com.tr için gönderen doğrulaması (domain/spf/dkim kayıtları)
- Teknopark açık adres metni ve (varsa) Google Maps embed koordinatları
- Sosyal medya linkleri (LinkedIn/Facebook/Instagram)

## 4) Success Criteria (Başarı Kriterleri)
- POC başarıyla e‑posta gönderir; Mongo ve JWT testleri geçer
- Frontend/Backend entegrasyonu stabil (REACT_APP_BACKEND_URL ve /api prefix doğru)
- Admin paneli üzerinden içeriklerin TR/EN yönetimi yapılabilir
- İletişim formu tam akış: validasyon → kayıt → e‑posta → UI geri bildirim
- SEO kontrolleri (title/meta) her sayfada mevcut; Lighthouse kabul edilebilir skorlar
- Tasarım kurumsal, tutarlı, responsive; logo modernize edilmiş SVG ile kullanılır

Notlar & Kısıtlar:
- .env dosyalarındaki mevcut anahtarları (MONGO_URL, REACT_APP_BACKEND_URL) değiştirmeyin
- Backend 0.0.0.0:8001 üzerinde çalışır; tüm API rotaları /api ile başlar
- Görsel/ikonlar placeholder ile başlayacak; gerçek logolar sonradan güncellenebilir
