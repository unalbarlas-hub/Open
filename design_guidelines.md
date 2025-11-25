{
  "project": {
    "name": "Atlas Yazılım ve Bilişim Hizmetleri A.Ş.",
    "tagline": "Ulaşım ve kurumsal yazılımda güvenilir teknoloji ortağınız",
    "brand_attributes": ["kurumsal", "güvenilir", "insan-merkezli", "modern", "şeffaf"],
    "style_influences": [
      "Swiss/International Typographic Style (temiz ızgara, net hiyerarşi)",
      "Bento/Grid karışımı içerik kartları (çözümler ve sektörler)",
      "Hafif glass/soft-edges CTA vurguları (aşırıya kaçmadan)"
    ]
  },

  "typography": {
    "headings": {
      "family": "Montserrat, Poppins",
      "selected": "Montserrat",
      "weights": [600, 700],
      "tracking": "-0.01em"
    },
    "body": {
      "family": "Inter, Open Sans",
      "selected": "Inter",
      "weights": [400, 500],
      "leading": "1.6"
    },
    "imports": {
      "google_fonts_link": "https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700&family=Inter:wght@400;500;600&display=swap"
    },
    "scale": {
      "h1": "text-4xl sm:text-5xl lg:text-6xl",
      "h2": "text-base md:text-lg",
      "body": "text-sm md:text-base",
      "small": "text-xs md:text-sm"
    }
  },

  "color_system": {
    "primary": "#203A5F",
    "secondary": "#7C8288",
    "background": "#F4F7FB",
    "accent": "#00B4FF",
    "text_heading": "#203A5F",
    "text_body": "#222222",
    "states": {
      "success": "#16A34A",
      "warning": "#F59E0B",
      "error": "#DC2626",
      "info": "#0EA5E9"
    },
    "gradients": {
      "hero_soft": "linear-gradient(180deg, #F4F7FB 0%, #F4F7FB 60%, rgba(0,180,255,0.08) 100%)",
      "section_accent": "linear-gradient(180deg, rgba(0,180,255,0.06) 0%, rgba(244,247,251,1) 100%)"
    },
    "rules": [
      "Gradients only on section backgrounds (max %20 viewport)",
      "No dark/saturated gradient combos; keep content areas solid"
    ]
  },

  "css_tokens": {
    "custom_properties": """:root{--brand-primary:#203A5F;--brand-secondary:#7C8288;--brand-bg:#F4F7FB;--brand-accent:#00B4FF;--brand-heading:#203A5F;--brand-body:#222222;--radius-sm:6px;--radius-md:10px;--radius-lg:16px;--shadow-sm:0 1px 2px rgba(0,0,0,0.06);--shadow-md:0 8px 24px rgba(32,58,95,0.15);--shadow-lg:0 16px 48px rgba(32,58,95,0.20);--btn-radius:8px;--btn-shadow:0 6px 18px rgba(0,180,255,0.25);--ring:#00B4FF}"",
    "tailwind_extend_note": "Use colors via inline style or Tailwind arbitary values (e.g. text-[color:var(--brand-heading)]) to stay in sync with tokens.",
    "backgrounds": {
      "hero": "bg-[image:var(--hero-gradient)]",
      "set_variable_example": ":root{--hero-gradient: linear-gradient(180deg,#F4F7FB 0%,#F4F7FB 60%,rgba(0,180,255,0.08) 100%);}"
    }
  },

  "layout_and_grid": {
    "container": "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
    "section_spacing": "py-12 sm:py-16 lg:py-24",
    "grid_3_col_desktop": "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8",
    "card_base": "bg-white rounded-[var(--radius-md)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-[box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5"
  },

  "navigation": {
    "header": {
      "height": "72px",
      "classes": "sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-white/70 bg-white/90 border-b border-[#E5EAF1]",
      "items": ["Anasayfa","Çözümler","Sektörler","Teknolojiler","Hakkımızda","Kariyer","İletişim"],
      "cta": {
        "label": "Teklif Al",
        "class": "ml-4 inline-flex items-center justify-center rounded-[var(--btn-radius)] bg-[color:var(--brand-accent)] px-4 py-2 text-white shadow-[var(--btn-shadow)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand-accent)]",
        "data_testid": "primary-cta-button"
      },
      "lang_switcher": {
        "type": "dropdown",
        "data_testid": "language-switcher",
        "items": ["TR","EN"]
      }
    },
    "footer": {
      "style": "bg-[#0f1d33] text-white",
      "columns": 4
    },
    "breadcrumbs": "Use ./components/ui/breadcrumb.jsx on inner pages"
  },

  "components": {
    "paths": {
      "button": "./components/ui/button",
      "card": "./components/ui/card",
      "tabs": "./components/ui/tabs",
      "accordion": "./components/ui/accordion",
      "dialog": "./components/ui/dialog",
      "sheet": "./components/ui/sheet",
      "badge": "./components/ui/badge",
      "input": "./components/ui/input",
      "label": "./components/ui/label",
      "textarea": "./components/ui/textarea",
      "select": "./components/ui/select",
      "switch": "./components/ui/switch",
      "table": "./components/ui/table",
      "pagination": "./components/ui/pagination",
      "navigation_menu": "./components/ui/navigation-menu",
      "breadcrumb": "./components/ui/breadcrumb",
      "popover": "./components/ui/popover",
      "tooltip": "./components/ui/tooltip",
      "calendar": "./components/ui/calendar",
      "sonner": "./components/ui/sonner"
    },
    "usage": [
      {
        "name": "Hero CTA Button",
        "component": "button",
        "variant": "professional/corporate",
        "classes": "rounded-[var(--btn-radius)] bg-[color:var(--brand-accent)] text-white px-6 py-3 shadow-[var(--btn-shadow)] hover:brightness-110 active:scale-95 focus-visible:ring-2 ring-[color:var(--brand-accent)] transition-[background-color,box-shadow,opacity]",
        "data_testid": "hero-primary-cta-button"
      },
      {
        "name": "Solution Card",
        "component": "card",
        "classes": "group bg-white border border-[#E5EAF1] rounded-[var(--radius-md)] p-6 hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-[box-shadow,transform]",
        "icon_style": "text-[color:var(--brand-primary)]",
        "data_testid": "solution-card"
      },
      {
        "name": "Cookie Banner",
        "component": "card",
        "classes": "fixed inset-x-4 bottom-4 z-50 bg-white/95 backdrop-blur border border-[#E5EAF1] shadow-[var(--shadow-md)] rounded-[var(--radius-lg)] p-4 flex items-center gap-4",
        "data_testid": "cookie-banner"
      },
      {
        "name": "Admin Table",
        "component": "table",
        "classes": "text-sm",
        "data_testid": "admin-table"
      }
    ]
  },

  "pages": {
    "routes": [
      {"path": "/", "name": "Anasayfa"},
      {"path": "/cozumler", "name": "Çözümler"},
      {"path": "/sektorler", "name": "Sektörel Çözümler"},
      {"path": "/teknolojiler", "name": "Teknolojiler"},
      {"path": "/hakkimizda", "name": "Hakkımızda"},
      {"path": "/kariyer", "name": "Kariyer"},
      {"path": "/iletisim", "name": "İletişim"},
      {"path": "/admin", "name": "Admin"}
    ],
    "home": {
      "hero": {
        "background": "use color_system.gradients.hero_soft",
        "headline": "Türkiye'nin ulaşım ve kurumsal yazılım çözümleri",
        "subcopy": "NetBus, A-Bilet, Araç Takip ve daha fazlasıyla uçtan uca dijital dönüşüm",
        "primary_cta": "Teklif Al",
        "secondary_cta": "Çözümlerimizi Keşfedin"
      },
      "stats": ["Müşteri", "Şehir", "Entegrasyon", "Yıl"],
      "solutions_grid": {
        "columns": "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
        "items": ["NetBus", "A-Bilet", "Araç Takip", "CRM/ERP", "Tahsilat", "Özel Yazılım", "Plaka Tanıma"]
      },
      "sectors": {"columns": "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"},
      "why_atlas": {"pattern": "bento grid with 1x2 + stats tile"},
      "references": {"type": "logo wall + testimonial"},
      "cta": {"style": "full-width band on light accent"}
    },
    "solutions": {
      "filter": "./components/ui/tabs for ürün kategorileri",
      "cards": "Use components.usage Solution Card",
      "detail_link": true
    },
    "sectors": {"cards": 6, "iconography": "tech + transportation icons"},
    "technologies": {
      "content": ["Mimari", "Güvenlik", "Entegrasyon", "Raporlama"],
      "pattern": "accordion for details + code-like blocks"
    },
    "about": {"sections": ["Tarihçe", "Vizyon", "Misyon", "Değerler"]},
    "careers": {
      "list": "cards with apply button",
      "apply_dialog": "./components/ui/dialog",
      "data_testid": "apply-now-button"
    },
    "contact": {
      "form": "name, email, company, phone, message",
      "map": "Google Maps iframe for Teknopark",
      "data_testid": ["contact-form", "contact-submit-button"]
    },
    "admin": {
      "auth": "login with form + validation",
      "dashboard": "stats cards + charts (Recharts)",
      "content_management": ["solutions CRUD", "sectors CRUD", "references CRUD"],
      "table": "use ./components/ui/table with pagination and dialogs",
      "calendar_usage": "If date picking needed, use ./components/ui/calendar"
    }
  },

  "images_urls": [
    {
      "category": "hero",
      "description": "Modern cam cepheli kurumsal bina (mavi tonlar)",
      "url": "https://images.unsplash.com/photo-1708192548842-2d8babc7ddd3?crop=entropy&cs=srgb&fm=jpg&q=85"
    },
    {
      "category": "references/background",
      "description": "Koyu mavi minimal gökdelen yüzeyi",
      "url": "https://images.unsplash.com/photo-1708192548343-6359167a3efe?crop=entropy&cs=srgb&fm=jpg&q=85"
    },
    {
      "category": "sectors",
      "description": "Cam gökdelen perspektif",
      "url": "https://images.unsplash.com/photo-1646800474692-e2a34c3da94f?crop=entropy&cs=srgb&fm=jpg&q=85"
    },
    {
      "category": "about/values",
      "description": "Minimal kurumsal mavi tonlu bina detayı",
      "url": "https://images.unsplash.com/photo-1547895749-86b3b1ab95ce?crop=entropy&cs=srgb&fm=jpg&q=85"
    },
    {
      "category": "fallback",
      "description": "Pexels kurumsal mavi doku",
      "url": "https://images.pexels.com/photos/443413/pexels-photo-443413.jpeg"
    }
  ],

  "icons": {
    "library": "lucide-react",
    "tech": ["Cpu", "ShieldCheck", "Cloud", "Server", "Network"],
    "transport": ["Bus", "Navigation", "Map", "Route", "Satellite"]
  },

  "micro_interactions_and_motion": {
    "library": "framer-motion",
    "principles": [
      "Entrance: fade-in + slight translate-y (8–12px)",
      "Hover: elevation + -translate-y-0.5 on cards",
      "Buttons: brightness + subtle scale(0.98) on press",
      "Respect prefers-reduced-motion: reduce durations/transforms"
    ],
    "timings": {"fast": 120, "base": 200, "slow": 320},
    "avoid": ["transition: all"],
    "examples": {
      "card_hover": "transition-[box-shadow,transform] duration-200 ease-out hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5",
      "button_hover": "transition-[background-color,box-shadow,opacity] duration-200 ease-out hover:brightness-110 active:scale-95"
    }
  },

  "libraries_and_installation": {
    "framer_motion": {
      "install": "yarn add framer-motion",
      "use": "Animate sections on scroll and hover"
    },
    "recharts": {
      "install": "yarn add recharts",
      "use": "Admin dashboard charts (LineChart, BarChart, PieChart)"
    },
    "react_i18next": {
      "install": "yarn add i18next react-i18next",
      "use": "TR/EN dil desteği, resources klasörü ile yapılandırma"
    },
    "react_helmet_async": {
      "install": "yarn add react-helmet-async",
      "use": "SEO meta ve structured data"
    },
    "flowbite_optional": {
      "install": "yarn add flowbite && yarn add -D flowbite",
      "use": "İsteğe bağlı timeline/steps. Shadcn öncelikli."
    }
  },

  "i18n": {
    "languages": ["tr", "en"],
    "namespace_suggestion": ["common", "home", "solutions", "about", "career", "contact", "admin"],
    "switcher": "Use ./components/ui/dropdown-menu for TR/EN",
    "testids": ["language-switcher", "lang-option-tr", "lang-option-en"],
    "note": "Tüm buton ve linklere data-testid ekleyin"
  },

  "seo": {
    "helmet_provider": "<HelmetProvider> around <App />",
    "meta_per_page": ["title", "description", "og:*, twitter:*"] ,
    "structured_data": "Organization + Product schema for solutions",
    "html_lang": "Dynamic via i18n language"
  },

  "accessibility": {
    "contrast": "WCAG AA: text vs bg minimum 4.5:1",
    "focus_states": "Use visible ring with brand accent",
    "keyboard": "All nav/menu/dialog fully operable",
    "reduced_motion": "Respect prefers-reduced-motion media query",
    "aria": "Provide aria-labels for icons-only buttons"
  },

  "testing_attributes": {
    "rule": "All interactive/critical elements must include data-testid in kebab-case describing role",
    "examples": [
      "data-testid=\"primary-cta-button\"",
      "data-testid=\"language-switcher\"",
      "data-testid=\"solutions-filter-tabs\"",
      "data-testid=\"contact-form\"",
      "data-testid=\"admin-table\"",
      "data-testid=\"login-form-submit-button\""
    ]
  },

  "example_code_snippets": {
    "logo_svg_inline": """<svg width=\"28\" height=\"28\" viewBox=\"0 0 48 48\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#00B4FF\" stop-opacity=\"0.85\"/><stop offset=\"100%\" stop-color=\"#00B4FF\" stop-opacity=\"0.35\"/></linearGradient></defs><circle cx=\"24\" cy=\"24\" r=\"12\" fill=\"url(#g)\"/><path d=\"M24 8c-3.5 0-6.6 1.6-8.6 4.1 2.2 1 4.6 1.6 7.1 1.6 4.7 0 8.9-1.8 11.9-4.7C31.9 8.7 28.1 8 24 8Z\" fill=\"#203A5F\" opacity=\".35\"/><path d=\"M18.5 22c1.4-2.1 3.8-3.5 6.5-3.5 2.7 0 5.1 1.4 6.5 3.5l2.5 8.5c.4 1.3-.6 2.5-2 2.5H18c-1.4 0-2.4-1.2-2-2.5l2.5-8.5Z\" fill=\"#203A5F\"/><circle cx=\"25\" cy=\"18\" r=\"2.5\" fill=\"#00B4FF\"/></svg>""",
    "header_markup": """<header class=\"sticky top-0 z-40 bg-white/90 backdrop-blur border-b\"><div class=\"max-w-7xl mx-auto h-[72px] flex items-center justify-between px-4\"><a href=\"/\" class=\"flex items-center gap-2\" data-testid=\"brand-logo\">{LogoSVG}<span class=\"font-semibold text-[color:var(--brand-primary)]\">Atlas Yazılım</span></a><nav class=\"hidden md:flex items-center gap-6\">{/* nav items */}</nav><div class=\"flex items-center gap-2\"><button class=\"rounded-[var(--btn-radius)] bg-[color:var(--brand-accent)] text-white px-4 py-2 shadow-[var(--btn-shadow)]\" data-testid=\"primary-cta-button\">Teklif Al</button><div data-testid=\"language-switcher\">{/* dropdown */}</div></div></div></header>""",
    "cookie_banner_jsx": """<div className=\"fixed inset-x-4 bottom-4 z-50 bg-white/95 backdrop-blur border border-[#E5EAF1] shadow-[var(--shadow-md)] rounded-[var(--radius-lg)] p-4 flex items-center gap-4\" role=\"region\" aria-label=\"cookie consent\" data-testid=\"cookie-banner\"><p className=\"text-[color:var(--brand-body)] text-sm\">Çerezleri deneyimi iyileştirmek için kullanıyoruz.</p><div className=\"ml-auto flex gap-2\"><button className=\"px-3 py-2 rounded-md border text-[color:var(--brand-primary)] hover:bg-[#F0F6FF] transition-[background-color] duration-200\" data-testid=\"cookie-settings-button\">Ayarlar</button><button className=\"px-3 py-2 rounded-md bg-[color:var(--brand-accent)] text-white hover:brightness-110 transition-[filter] duration-200\" data-testid=\"cookie-accept-button\">Kabul Et</button></div></div>""",
    "router_skeleton": """import { BrowserRouter, Routes, Route } from 'react-router-dom';import Home from './pages/Home';export default function App(){return(<BrowserRouter><Routes><Route path=\"/\" element={<Home/>}/><Route path=\"/cozumler\" element={<Solutions/>}/><Route path=\"/sektorler\" element={<Sectors/>}/><Route path=\"/teknolojiler\" element={<Technologies/>}/><Route path=\"/hakkimizda\" element={<About/>}/><Route path=\"/kariyer\" element={<Careers/>}/><Route path=\"/iletisim\" element={<Contact/>}/><Route path=\"/admin\" element={<Admin/>}/></Routes></BrowserRouter>)}"""
  },

  "admin_panel": {
    "login": {
      "fields": ["email", "password"],
      "validation": "react-hook-form + zod",
      "testids": ["login-form", "login-email-input", "login-password-input", "login-form-submit-button"]
    },
    "dashboard": {
      "stat_cards": 4,
      "charts": ["LineChart: aktif kullanıcılar", "BarChart: modül kullanımı"],
      "quick_actions": ["Yeni referans", "İçerik güncelle"]
    },
    "content_crud": {
      "entities": ["solutions", "sectors", "references"],
      "table_patterns": "table + pagination + dialog confirm",
      "testids": ["admin-add-button", "admin-edit-button", "admin-delete-button"]
    }
  },

  "component_path": "./components/ui/* (jsx)",

  "instructions_to_main_agent": [
    "Respect provided palette and tokens; do not introduce purple hues.",
    "Mobile-first: stack all grids to 1 col on < md, 2 col on md, 3 col on lg.",
    "Use shadcn components from ./components/ui/*.jsx only; avoid native HTML widgets for dropdown/calendar/toast.",
    "Add data-testid to every interactive and key informational element.",
    "No universal 'transition: all'; scope transitions to specific properties.",
    "Do not center .App container with text-align: center; keep natural reading flow.",
    "Gradients limited to large section backgrounds; content blocks remain solid.",
    "If any date selection is needed, use ./components/ui/calendar.jsx",
    "Use lucide-react for all icons.",
    "Implement cookie banner and language switcher before launch."
  ],

  "quality_checklist": [
    "Typography loaded and applied (Montserrat/Inter)",
    "Color tokens bound to Tailwind classes or CSS vars",
    "Header sticky with visible focus states",
    "Hero readable over gradient (contrast AA)",
    "Cards animate on hover; respect reduced motion",
    "All CTAs and nav links have data-testid",
    "SEO with Helmet set per route",
    "i18n strings extracted to locales"
  ],

  "notes": "Design is minimal, airy, corporate-warm. Use generous spacing (2–3x). Keep dark navy for headings/nav, turquoise for CTAs and active rings."
}


---
General UI UX Design Guidelines
    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms
    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text
   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json

 **GRADIENT RESTRICTION RULE**
NEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc
NEVER use dark gradients for logo, testimonial, footer etc
NEVER let gradients cover more than 20% of the viewport.
NEVER apply gradients to text-heavy content or reading areas.
NEVER use gradients on small UI elements (<100px width).
NEVER stack multiple gradient layers in the same viewport.

**ENFORCEMENT RULE:**
    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors

**How and where to use:**
   • Section backgrounds (not content backgrounds)
   • Hero section header content. Eg: dark to light to dark color
   • Decorative overlays and accent elements only
   • Hero section with 2-3 mild color
   • Gradients creation can be done for any angle say horizontal, vertical or diagonal

- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**

</Font Guidelines>

- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. 
   
- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.

- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.
   
- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly
    Eg: - if it implies playful/energetic, choose a colorful scheme
           - if it implies monochrome/minimal, choose a black–white/neutral scheme

**Component Reuse:**
	- Prioritize using pre-existing components from src/components/ui when applicable
	- Create new components that match the style and conventions of existing components when needed
	- Examine existing components to understand the project's component patterns before creating new ones

**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component

**Best Practices:**
	- Use Shadcn/UI as the primary component library for consistency and accessibility
	- Import path: ./components/[component-name]

**Export Conventions:**
	- Components MUST use named exports (export const ComponentName = ...)
	- Pages MUST use default exports (export default function PageName() {...})

**Toasts:**
  - Use `sonner` for toasts"
  - Sonner component are located in `/app/src/components/ui/sonner.tsx`

Use 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals."}