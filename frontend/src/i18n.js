import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  tr: {
    translation: {
      // Navigation
      nav: {
        home: 'Anasayfa',
        solutions: 'Çözümler',
        sectors: 'Sektörel Çözümler',
        technologies: 'Teknolojiler',
        about: 'Hakkımızda',
        career: 'Kariyer',
        contact: 'İletişim',
        getQuote: 'Teklif Al'
      },
      // Hero
      hero: {
        title: 'Ulaşım Teknolojisinde En Akıllı Yol Arkadaşınız',
        subtitle: 'Atlas Yazılım, karayolu taşımacılık sektörüne 2007\'den beri biletleme, araç takip, tahsilat ve sadakat çözümleri sunan, %100 yerli bir teknoloji şirketidir. NetBus biletleme altyapısından araç takip sistemine, A-Bilet süper uygulamasından CRM ve ERP çözümlerine kadar tüm işinizi tek platformda yönetmenizi sağlarız.',
        cta1: 'Demo Talep Et',
        cta2: 'Çözümlerimizi Keşfet'
      },
      // Stats
      stats: {
        years: '2007\'den beri sektörde',
        tickets: 'Günde 100.000+ biletlendirme',
        vehicles: '10.000+ araç takip altyapısı',
        partners: '100+ iş ortağı'
      },
      // Solutions
      solutions: {
        title: 'Çözümlerimiz',
        subtitle: 'Ulaşım sektörüne özel entegre teknoloji çözümleri',
        learnMore: 'Detaylı Bilgi Al'
      },
      // Sectors
      sectors: {
        title: 'Sektörel Çözümler',
        subtitle: 'Ulaşım Sektöründen Tesis Yönetimine, Uçtan Uca Atlas Ekosistemi'
      },
      // Why Atlas
      whyAtlas: {
        title: 'Neden Atlas Yazılım?',
        reason1Title: 'Sektör Odaklı Yaklaşım',
        reason1Text: 'Karayolu taşımacılık sektöründe büyümüş, sahayı ve otogar dinamiklerini bilen bir ekibiz.',
        reason2Title: '%100 Yerli Teknoloji & Esnek Mimari',
        reason2Text: 'Kaynak kodları bize ait, ihtiyaçlarınıza göre hızla uyarlanabilen modüler bir yapı sunuyoruz.',
        reason3Title: 'Uçtan Uca Entegrasyon',
        reason3Text: 'Biletleme, araç takip, tahsilat, CRM, ERP ve raporlama tek platformda birleşir.',
        footer: 'Atlas Yazılım ile verinizi tek noktadan yönetin, işinizi büyütmeye odaklanın.'
      },
      // References
      references: {
        title: 'İş Ortaklarımız',
        subtitle: 'Türkiye ve bölge coğrafyasında 100+ firmaya hizmet veriyoruz'
      },
      // About
      about: {
        title: 'Atlas Yazılım Hakkında',
        text: 'Atlas Yazılım ve Bilişim Hizmetleri Tic. A.Ş., 2007 yılında özellikle karayolu taşımacılık sektörüne teknoloji ve sektörel çözümler üretmek amacıyla kurulmuş bir teknoloji şirketidir. Geliştirdiğimiz biletleme, araç takip, tahsilat ve kurumsal yazılım çözümleriyle Türkiye\'de ve bölge coğrafyasında yüzlerce firmaya hizmet veriyoruz. Amacımız; saha tecrübesi ile son teknolojiyi birleştirip, iş ortaklarımızın rekabet gücünü artırmaktır.',
        learnMore: 'Detaylı İncele'
      },
      // CTA
      cta: {
        title: 'Atlas Yazılım Çözümlerini Yerinde Görün',
        subtitle: 'İhtiyaçlarınıza en uygun çözümleri birlikte belirleyelim. Size özel bir demo ve keşif toplantısı planlayalım.',
        button: 'Demo Talep Et'
      },
      // Footer
      footer: {
        description: 'Ulaşım ve lojistik sektörüne özel teknolojiler geliştiren %100 yerli yazılım şirketi.',
        quickLinks: 'Hızlı Menü',
        contact: 'İletişim',
        address: 'İstanbul Teknopark, Türkiye',
        copyright: '© 2025 Atlas Yazılım ve Bilişim Hizmetleri Tic. A.Ş. Tüm hakları saklıdır.',
        kvkk: 'KVKK ve Aydınlatma Metni'
      },
      // Contact Page
      contactPage: {
        title: 'İletişim',
        subtitle: 'Size nasıl yardımcı olabiliriz?',
        form: {
          name: 'Ad Soyad',
          company: 'Firma Adı',
          email: 'E-posta',
          phone: 'Telefon',
          topic: 'Konu',
          message: 'Mesaj',
          consent: 'KVKK aydınlatma metnini okudum ve onaylıyorum',
          submit: 'Gönder',
          topics: {
            demo: 'Demo',
            quote: 'Teklif',
            support: 'Destek',
            other: 'Diğer'
          },
          success: 'Mesajınız başarıyla gönderildi. En kısa sürede size dönüş yapacağız.',
          error: 'Bir hata oluştu. Lütfen tekrar deneyin.'
        },
        info: {
          title: 'İletişim Bilgileri',
          phone: '+90 (212) 658 00 32',
          email: 'iletisim@atlasyazilim.com.tr',
          address: 'İstanbul Teknopark, Türkiye'
        }
      },
      // Technologies Page
      tech: {
        title: 'Teknolojiler',
        subtitle: 'Modern, ölçeklenebilir ve güvenli teknoloji altyapımız',
        architecture: {
          title: 'Mimari & Altyapı',
          text: 'Modüler yapı, yüksek ölçeklenebilirlik, yüksek performans.'
        },
        security: {
          title: 'Güvenlik',
          text: 'Veritabanı güvenliği, şifreleme, yetkilendirme, loglama.'
        },
        integration: {
          title: 'Entegrasyon Yetkinliği',
          text: 'Bankalar, ödeme kuruluşları, sanal POS, üçüncü parti API bağlantıları.'
        },
        reporting: {
          title: 'Raporlama & Analitik',
          text: 'Kar merkezlerine, hat bazına, araca ve şubeye göre detaylı raporlama.'
        }
      },
      // Career Page
      careerPage: {
        title: 'Kariyer',
        subtitle: 'Atlas Yazılım ekibine katılın',
        intro: 'Atlas Yazılım ekibine katılmak ister misiniz? Ulaşım teknolojilerinde fark yaratmak için yazılımcılar, analistler ve saha danışmanları arıyoruz.',
        culture: 'Öğrenme, gelişim, esnek çalışma.',
        openPositions: 'Açık Pozisyonlar',
        apply: 'Başvur',
        nop ositions: 'Şu anda açık pozisyon bulunmamaktadır.',
        sendCV: 'CV\'nizi bizimle paylaşın'
      },
      // About Page
      aboutPage: {
        title: 'Hakkımızda',
        history: 'Tarihçe',
        vision: 'Vizyon',
        visionText: 'Ulaşım odaklı teknolojilerde bölgesel lider olmak, veriyi merkeze alan çözümler geliştirmek.',
        mission: 'Misyon',
        missionText: 'İş ortaklarımızın operasyonlarını sadeleştiren, karlılıklarını artıran, güvenilir yazılım çözümleri üretmek.',
        values: 'Değerler',
        value1: 'Güvenilirlik',
        value2: 'Süreklilik',
        value3: 'Saha Tecrübesi',
        value4: 'İnovasyon'
      },
      // Cookie Banner
      cookie: {
        text: 'Çerezleri deneyimi iyileştirmek için kullanıyoruz.',
        settings: 'Ayarlar',
        accept: 'Kabul Et'
      },
      // Common
      common: {
        loading: 'Yükleniyor...',
        error: 'Bir hata oluştu',
        readMore: 'Devamını Oku',
        backToHome: 'Anasayfaya Dön'
      }
    }
  },
  en: {
    translation: {
      // Navigation
      nav: {
        home: 'Home',
        solutions: 'Solutions',
        sectors: 'Sectoral Solutions',
        technologies: 'Technologies',
        about: 'About Us',
        career: 'Career',
        contact: 'Contact',
        getQuote: 'Get a Quote'
      },
      // Hero
      hero: {
        title: 'Your Smartest Partner in Transportation Technology',
        subtitle: 'Atlas Software has been providing ticketing, vehicle tracking, collection and loyalty solutions to the road transportation sector as a 100% local technology company since 2007. From NetBus ticketing infrastructure to vehicle tracking system, from A-Bilet super app to CRM and ERP solutions, we enable you to manage all your business on a single platform.',
        cta1: 'Request Demo',
        cta2: 'Explore Our Solutions'
      },
      // Stats
      stats: {
        years: 'In the sector since 2007',
        tickets: '100,000+ ticketing capacity/day',
        vehicles: '10,000+ vehicle tracking infrastructure',
        partners: '100+ business partners'
      },
      // Solutions
      solutions: {
        title: 'Our Solutions',
        subtitle: 'Integrated technology solutions for the transportation sector',
        learnMore: 'Learn More'
      },
      // Sectors
      sectors: {
        title: 'Sectoral Solutions',
        subtitle: 'From Transportation Sector to Facility Management, End-to-End Atlas Ecosystem'
      },
      // Why Atlas
      whyAtlas: {
        title: 'Why Atlas Software?',
        reason1Title: 'Sector-Focused Approach',
        reason1Text: 'We are a team that has grown in the road transportation sector and knows the field and bus terminal dynamics.',
        reason2Title: '100% Local Technology & Flexible Architecture',
        reason2Text: 'We own the source codes and offer a modular structure that can be quickly adapted to your needs.',
        reason3Title: 'End-to-End Integration',
        reason3Text: 'Ticketing, vehicle tracking, collection, CRM, ERP and reporting are combined in a single platform.',
        footer: 'Manage your data from a single point with Atlas Software, focus on growing your business.'
      },
      // References
      references: {
        title: 'Our Business Partners',
        subtitle: 'We serve 100+ companies in Turkey and regional geography'
      },
      // About
      about: {
        title: 'About Atlas Software',
        text: 'Atlas Software and IT Services Inc. is a technology company founded in 2007 to produce technology and sectoral solutions especially for the road transportation sector. With our ticketing, vehicle tracking, collection and corporate software solutions, we serve hundreds of companies in Turkey and regional geography. Our aim is to combine field experience with the latest technology and increase the competitiveness of our business partners.',
        learnMore: 'Learn More'
      },
      // CTA
      cta: {
        title: 'See Atlas Software Solutions in Action',
        subtitle: 'Let\'s determine the most suitable solutions for your needs together. Let\'s plan a special demo and discovery meeting for you.',
        button: 'Request Demo'
      },
      // Footer
      footer: {
        description: '100% local software company developing special technologies for the transportation and logistics sector.',
        quickLinks: 'Quick Links',
        contact: 'Contact',
        address: 'Istanbul Teknopark, Turkey',
        copyright: '© 2025 Atlas Software and IT Services Inc. All rights reserved.',
        kvkk: 'Privacy Policy'
      },
      // Contact Page
      contactPage: {
        title: 'Contact',
        subtitle: 'How can we help you?',
        form: {
          name: 'Full Name',
          company: 'Company Name',
          email: 'Email',
          phone: 'Phone',
          topic: 'Subject',
          message: 'Message',
          consent: 'I have read and accept the privacy policy',
          submit: 'Submit',
          topics: {
            demo: 'Demo',
            quote: 'Quote',
            support: 'Support',
            other: 'Other'
          },
          success: 'Your message has been sent successfully. We will get back to you as soon as possible.',
          error: 'An error occurred. Please try again.'
        },
        info: {
          title: 'Contact Information',
          phone: '+90 (212) 658 00 32',
          email: 'iletisim@atlasyazilim.com.tr',
          address: 'Istanbul Teknopark, Turkey'
        }
      },
      // Technologies Page
      tech: {
        title: 'Technologies',
        subtitle: 'Our modern, scalable and secure technology infrastructure',
        architecture: {
          title: 'Architecture & Infrastructure',
          text: 'Modular structure, high scalability, high performance.'
        },
        security: {
          title: 'Security',
          text: 'Database security, encryption, authorization, logging.'
        },
        integration: {
          title: 'Integration Competence',
          text: 'Banks, payment institutions, virtual POS, third party API connections.'
        },
        reporting: {
          title: 'Reporting & Analytics',
          text: 'Detailed reporting by profit centers, line basis, vehicle and branch.'
        }
      },
      // Career Page
      careerPage: {
        title: 'Career',
        subtitle: 'Join the Atlas Software team',
        intro: 'Would you like to join the Atlas Software team? We are looking for software developers, analysts and field consultants to make a difference in transportation technologies.',
        culture: 'Learning, development, flexible working.',
        openPositions: 'Open Positions',
        apply: 'Apply',
        noPositions: 'There are currently no open positions.',
        sendCV: 'Share your CV with us'
      },
      // About Page
      aboutPage: {
        title: 'About Us',
        history: 'History',
        vision: 'Vision',
        visionText: 'To be a regional leader in transportation-oriented technologies, to develop data-centric solutions.',
        mission: 'Mission',
        missionText: 'To produce reliable software solutions that simplify the operations of our business partners and increase their profitability.',
        values: 'Values',
        value1: 'Reliability',
        value2: 'Continuity',
        value3: 'Field Experience',
        value4: 'Innovation'
      },
      // Cookie Banner
      cookie: {
        text: 'We use cookies to improve the experience.',
        settings: 'Settings',
        accept: 'Accept'
      },
      // Common
      common: {
        loading: 'Loading...',
        error: 'An error occurred',
        readMore: 'Read More',
        backToHome: 'Back to Home'
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'tr',
    fallbackLng: 'tr',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
