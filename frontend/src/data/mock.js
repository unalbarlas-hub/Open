// Mock data for Glovo clone

export const categories = [
  { id: 1, name: "Restaurants", icon: "🍽️", slug: "restaurants", color: "#FFC244" },
  { id: 2, name: "Groceries", icon: "🛒", slug: "groceries", color: "#00A082" },
  { id: 3, name: "Pharmacy", icon: "💊", slug: "pharmacy", color: "#FF6B6B" },
  { id: 4, name: "Shops", icon: "🛍️", slug: "shops", color: "#9B59B6" },
  { id: 5, name: "Courier", icon: "📦", slug: "courier", color: "#3498DB" },
  { id: 6, name: "Alcohol", icon: "🍷", slug: "alcohol", color: "#E74C3C" },
  { id: 7, name: "Flowers", icon: "💐", slug: "flowers", color: "#FF69B4" },
  { id: 8, name: "Pet Supplies", icon: "🐾", slug: "pets", color: "#F39C12" }
];

export const cuisineFilters = [
  { id: 1, name: "All", slug: "all" },
  { id: 2, name: "Pizza", slug: "pizza" },
  { id: 3, name: "Burgers", slug: "burgers" },
  { id: 4, name: "Sushi", slug: "sushi" },
  { id: 5, name: "Asian", slug: "asian" },
  { id: 6, name: "Healthy", slug: "healthy" },
  { id: 7, name: "Mexican", slug: "mexican" },
  { id: 8, name: "Italian", slug: "italian" },
  { id: 9, name: "Desserts", slug: "desserts" },
  { id: 10, name: "Breakfast", slug: "breakfast" }
];

export const restaurants = [
  {
    id: 1,
    name: "Pizza Hut",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop",
    cuisine: "Pizza, Italian",
    rating: 4.5,
    reviewCount: 2340,
    deliveryTime: "20-30",
    deliveryFee: 1.99,
    discount: "20% off",
    isPrime: true,
    isNew: false,
    category: "pizza"
  },
  {
    id: 2,
    name: "Five Guys",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop",
    cuisine: "Burgers, American",
    rating: 4.7,
    reviewCount: 5621,
    deliveryTime: "15-25",
    deliveryFee: 2.49,
    discount: null,
    isPrime: true,
    isNew: false,
    category: "burgers"
  },
  {
    id: 3,
    name: "Wagamama",
    image: "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400&h=300&fit=crop",
    cuisine: "Asian, Japanese",
    rating: 4.4,
    reviewCount: 3210,
    deliveryTime: "25-35",
    deliveryFee: 1.49,
    discount: "Free delivery",
    isPrime: false,
    isNew: false,
    category: "asian"
  },
  {
    id: 4,
    name: "Domino's Pizza",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop",
    cuisine: "Pizza, Fast Food",
    rating: 4.2,
    reviewCount: 8920,
    deliveryTime: "20-30",
    deliveryFee: 0,
    discount: "Buy 1 Get 1",
    isPrime: true,
    isNew: false,
    category: "pizza"
  },
  {
    id: 5,
    name: "Poke Bowl Co",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    cuisine: "Healthy, Hawaiian",
    rating: 4.8,
    reviewCount: 1560,
    deliveryTime: "20-30",
    deliveryFee: 2.99,
    discount: null,
    isPrime: false,
    isNew: true,
    category: "healthy"
  },
  {
    id: 6,
    name: "Taco Bell",
    image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=300&fit=crop",
    cuisine: "Mexican, Fast Food",
    rating: 4.1,
    reviewCount: 4520,
    deliveryTime: "15-25",
    deliveryFee: 1.99,
    discount: "15% off",
    isPrime: true,
    isNew: false,
    category: "mexican"
  },
  {
    id: 7,
    name: "Sushi Daily",
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop",
    cuisine: "Sushi, Japanese",
    rating: 4.6,
    reviewCount: 2100,
    deliveryTime: "30-40",
    deliveryFee: 2.49,
    discount: null,
    isPrime: false,
    isNew: false,
    category: "sushi"
  },
  {
    id: 8,
    name: "McDonald's",
    image: "https://images.unsplash.com/photo-1586816001966-79b736744398?w=400&h=300&fit=crop",
    cuisine: "Burgers, Fast Food",
    rating: 4.0,
    reviewCount: 12500,
    deliveryTime: "10-20",
    deliveryFee: 0.99,
    discount: null,
    isPrime: true,
    isNew: false,
    category: "burgers"
  },
  {
    id: 9,
    name: "The Breakfast Club",
    image: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400&h=300&fit=crop",
    cuisine: "Breakfast, Brunch",
    rating: 4.5,
    reviewCount: 890,
    deliveryTime: "25-35",
    deliveryFee: 2.49,
    discount: "Free coffee",
    isPrime: false,
    isNew: true,
    category: "breakfast"
  },
  {
    id: 10,
    name: "Dolce Vita",
    image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop",
    cuisine: "Desserts, Ice Cream",
    rating: 4.7,
    reviewCount: 1230,
    deliveryTime: "20-30",
    deliveryFee: 1.99,
    discount: null,
    isPrime: false,
    isNew: false,
    category: "desserts"
  },
  {
    id: 11,
    name: "KFC",
    image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&h=300&fit=crop",
    cuisine: "Chicken, Fast Food",
    rating: 4.2,
    reviewCount: 7650,
    deliveryTime: "15-25",
    deliveryFee: 1.49,
    discount: "€5 off",
    isPrime: true,
    isNew: false,
    category: "burgers"
  },
  {
    id: 12,
    name: "Vapiano",
    image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=400&h=300&fit=crop",
    cuisine: "Italian, Pasta",
    rating: 4.3,
    reviewCount: 2890,
    deliveryTime: "25-40",
    deliveryFee: 2.99,
    discount: null,
    isPrime: false,
    isNew: false,
    category: "italian"
  }
];

export const groceryStores = [
  {
    id: 1,
    name: "Carrefour Express",
    image: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
    type: "Supermarket",
    deliveryTime: "15-25",
    deliveryFee: 1.99
  },
  {
    id: 2,
    name: "Lidl",
    image: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=400&h=300&fit=crop",
    type: "Supermarket",
    deliveryTime: "20-30",
    deliveryFee: 2.49
  },
  {
    id: 3,
    name: "Fresh Market",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop",
    type: "Organic",
    deliveryTime: "25-35",
    deliveryFee: 2.99
  }
];

export const promotions = [
  {
    id: 1,
    title: "Free Delivery",
    subtitle: "On your first 3 orders",
    bgColor: "#00A082",
    code: "WELCOME"
  },
  {
    id: 2,
    title: "Flash Deals",
    subtitle: "Up to 50% off selected restaurants",
    bgColor: "#FFC244",
    code: null
  },
  {
    id: 3,
    title: "Prime Members",
    subtitle: "Unlimited free delivery for €5.99/month",
    bgColor: "#00A082",
    code: null
  }
];

export const quickFilters = [
  { id: 1, name: "Free Delivery", icon: "truck" },
  { id: 2, name: "Offers", icon: "percent" },
  { id: 3, name: "Under 30 min", icon: "clock" },
  { id: 4, name: "Top Rated", icon: "star" },
  { id: 5, name: "Prime", icon: "crown" }
];

export const footerLinks = {
  company: [
    { name: "About us", url: "#" },
    { name: "Careers", url: "#" },
    { name: "Glovo Prime", url: "#" },
    { name: "Blog", url: "#" }
  ],
  partner: [
    { name: "Become a rider", url: "#" },
    { name: "Become a partner", url: "#" },
    { name: "Courier", url: "#" }
  ],
  links: [
    { name: "Help Center", url: "#" },
    { name: "Contact us", url: "#" },
    { name: "Privacy Policy", url: "#" },
    { name: "Terms of Service", url: "#" }
  ]
};
