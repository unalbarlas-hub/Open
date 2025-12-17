// Mock data for Yemeksepeti clone

export const categories = [
  { id: 1, name: "Pizza", icon: "🍕", slug: "pizza" },
  { id: 2, name: "Burger", icon: "🍔", slug: "burger" },
  { id: 3, name: "Döner", icon: "🥙", slug: "doner" },
  { id: 4, name: "Tavuk", icon: "🍗", slug: "tavuk" },
  { id: 5, name: "Çiğ Köfte", icon: "🥬", slug: "cig-kofte" },
  { id: 6, name: "Tatlı", icon: "🍰", slug: "tatli" },
  { id: 7, name: "Kahvaltı", icon: "🥞", slug: "kahvalti" },
  { id: 8, name: "Kebap", icon: "🍢", slug: "kebap" },
  { id: 9, name: "Makarna", icon: "🍝", slug: "makarna" },
  { id: 10, name: "Sushi", icon: "🍱", slug: "sushi" },
  { id: 11, name: "Çorba", icon: "🥣", slug: "corba" },
  { id: 12, name: "Lahmacun", icon: "🫓", slug: "lahmacun" },
  { id: 13, name: "Pide", icon: "🥖", slug: "pide" },
  { id: 14, name: "Kokoreç", icon: "🌮", slug: "kokorec" },
  { id: 15, name: "Mantı", icon: "🥟", slug: "manti" },
  { id: 16, name: "Ev Yemekleri", icon: "🍲", slug: "ev-yemekleri" }
];

export const restaurants = [
  {
    id: 1,
    name: "Domino's Pizza",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop",
    cuisine: "Pizza, Fast Food",
    rating: 4.5,
    reviewCount: 2340,
    deliveryTime: "25-35",
    minOrder: 80,
    deliveryFee: 0,
    discount: "2 Al 1 Öde",
    isNew: false,
    isFavorite: false,
    category: "pizza"
  },
  {
    id: 2,
    name: "Burger King",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop",
    cuisine: "Burger, Fast Food",
    rating: 4.3,
    reviewCount: 5621,
    deliveryTime: "20-30",
    minOrder: 60,
    deliveryFee: 9.90,
    discount: "%30 İndirim",
    isNew: false,
    isFavorite: true,
    category: "burger"
  },
  {
    id: 3,
    name: "Köfteci Yusuf",
    image: "https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400&h=300&fit=crop",
    cuisine: "Köfte, Türk Mutfağı",
    rating: 4.7,
    reviewCount: 3210,
    deliveryTime: "30-40",
    minOrder: 100,
    deliveryFee: 0,
    discount: null,
    isNew: false,
    isFavorite: false,
    category: "kebap"
  },
  {
    id: 4,
    name: "Little Caesars",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop",
    cuisine: "Pizza, Fast Food",
    rating: 4.2,
    reviewCount: 1890,
    deliveryTime: "25-40",
    minOrder: 70,
    deliveryFee: 5.90,
    discount: "Büyük Boy Pizza 99₺",
    isNew: false,
    isFavorite: false,
    category: "pizza"
  },
  {
    id: 5,
    name: "Tavuk Dünyası",
    image: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=400&h=300&fit=crop",
    cuisine: "Tavuk, Fast Food",
    rating: 4.4,
    reviewCount: 4520,
    deliveryTime: "20-35",
    minOrder: 75,
    deliveryFee: 0,
    discount: "%25 İndirim",
    isNew: false,
    isFavorite: true,
    category: "tavuk"
  },
  {
    id: 6,
    name: "Çiğköftem",
    image: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=300&fit=crop",
    cuisine: "Çiğ Köfte, Vegan",
    rating: 4.6,
    reviewCount: 2100,
    deliveryTime: "15-25",
    minOrder: 50,
    deliveryFee: 0,
    discount: null,
    isNew: false,
    isFavorite: false,
    category: "cig-kofte"
  },
  {
    id: 7,
    name: "Simit Sarayı",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop",
    cuisine: "Kahvaltı, Börek",
    rating: 4.3,
    reviewCount: 3450,
    deliveryTime: "20-30",
    minOrder: 60,
    deliveryFee: 7.90,
    discount: "Kahvaltı Tabağı 79₺",
    isNew: false,
    isFavorite: false,
    category: "kahvalti"
  },
  {
    id: 8,
    name: "Usta Dönerci",
    image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop",
    cuisine: "Döner, Türk Mutfağı",
    rating: 4.8,
    reviewCount: 1560,
    deliveryTime: "25-35",
    minOrder: 70,
    deliveryFee: 0,
    discount: "%20 İndirim",
    isNew: true,
    isFavorite: false,
    category: "doner"
  },
  {
    id: 9,
    name: "McDonald's",
    image: "https://images.unsplash.com/photo-1586816001966-79b736744398?w=400&h=300&fit=crop",
    cuisine: "Burger, Fast Food",
    rating: 4.1,
    reviewCount: 8920,
    deliveryTime: "15-25",
    minOrder: 50,
    deliveryFee: 9.90,
    discount: null,
    isNew: false,
    isFavorite: true,
    category: "burger"
  },
  {
    id: 10,
    name: "Mado",
    image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop",
    cuisine: "Tatlı, Dondurma",
    rating: 4.5,
    reviewCount: 2340,
    deliveryTime: "20-30",
    minOrder: 80,
    deliveryFee: 0,
    discount: "Dondurma Festivali",
    isNew: false,
    isFavorite: false,
    category: "tatli"
  },
  {
    id: 11,
    name: "Popeyes",
    image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&h=300&fit=crop",
    cuisine: "Tavuk, Fast Food",
    rating: 4.3,
    reviewCount: 3210,
    deliveryTime: "20-30",
    minOrder: 65,
    deliveryFee: 8.90,
    discount: "%15 İndirim",
    isNew: false,
    isFavorite: false,
    category: "tavuk"
  },
  {
    id: 12,
    name: "Sbarro",
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop",
    cuisine: "Pizza, İtalyan",
    rating: 4.0,
    reviewCount: 980,
    deliveryTime: "30-45",
    minOrder: 90,
    deliveryFee: 0,
    discount: null,
    isNew: false,
    isFavorite: false,
    category: "pizza"
  }
];

export const promotions = [
  {
    id: 1,
    title: "İlk Siparişe Özel",
    subtitle: "%50'ye varan indirim",
    bgColor: "#FA0050",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=300&fit=crop"
  },
  {
    id: 2,
    title: "Süper Fırsatlar",
    subtitle: "Haftanın en iyi teklifleri",
    bgColor: "#FF6B35",
    image: "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=600&h=300&fit=crop"
  },
  {
    id: 3,
    title: "Ücretsiz Teslimat",
    subtitle: "100₺ ve üzeri siparişlerde",
    bgColor: "#00B894",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600&h=300&fit=crop"
  }
];

export const popularAreas = [
  "Kadıköy", "Beşiktaş", "Şişli", "Bakırköy", "Ataşehir", 
  "Üsküdar", "Maltepe", "Kartal", "Pendik", "Beylikdüzü",
  "Sarıyer", "Fatih", "Zeytinburnu", "Bağcılar", "Başakşehir"
];

export const cuisineTypes = [
  "Türk Mutfağı", "Fast Food", "Pizza", "Burger", "Döner",
  "Çin Mutfağı", "İtalyan", "Meksika", "Hint Mutfağı", "Japon",
  "Vegan", "Vejeteryan", "Deniz Ürünleri", "Tatlı", "Kahvaltı"
];

export const footerLinks = {
  about: [
    { name: "Hakkımızda", url: "#" },
    { name: "Kariyer", url: "#" },
    { name: "İletişim", url: "#" },
    { name: "Basın Odası", url: "#" }
  ],
  legal: [
    { name: "Kullanım Koşulları", url: "#" },
    { name: "Gizlilik Politikası", url: "#" },
    { name: "Çerez Politikası", url: "#" },
    { name: "KVKK", url: "#" }
  ],
  partner: [
    { name: "Restoran Ol", url: "#" },
    { name: "Kurye Ol", url: "#" },
    { name: "İş Ortağı Ol", url: "#" }
  ],
  help: [
    { name: "Yardım Merkezi", url: "#" },
    { name: "Sıkça Sorulan Sorular", url: "#" },
    { name: "Sipariş Takibi", url: "#" }
  ]
};
