# Motana - Backend Contracts & Integration Plan

## Overview
Food delivery platform for Batumi, Georgia with multi-language support (EN, TR, KA, RU)

---

## 1. Authentication System

### Google Social Login
- **Endpoint:** `POST /api/auth/google`
- **Request:** `{ token: string }` (Google OAuth token)
- **Response:** `{ user, access_token, refresh_token }`

### Email/Password Registration
- **Endpoint:** `POST /api/auth/register`
- **Request:** `{ email, password, name, phone }`
- **Response:** `{ user, access_token, refresh_token }`

### Email/Password Login
- **Endpoint:** `POST /api/auth/login`
- **Request:** `{ email, password }`
- **Response:** `{ user, access_token, refresh_token }`

### Get Current User
- **Endpoint:** `GET /api/auth/me`
- **Headers:** `Authorization: Bearer <token>`
- **Response:** `{ user }`

---

## 2. User Address Management

### Add Address
- **Endpoint:** `POST /api/addresses`
- **Request:** 
```json
{
  "label": "Home | Work | Other",
  "full_address": "string",
  "city": "Batumi",
  "district": "string",
  "building": "string",
  "floor": "string",
  "apartment": "string",
  "instructions": "string",
  "latitude": "number",
  "longitude": "number",
  "is_default": "boolean"
}
```

### Get User Addresses
- **Endpoint:** `GET /api/addresses`
- **Response:** `{ addresses: [] }`

### Update Address
- **Endpoint:** `PUT /api/addresses/{id}`

### Delete Address
- **Endpoint:** `DELETE /api/addresses/{id}`

### Set Default Address
- **Endpoint:** `PUT /api/addresses/{id}/default`

---

## 3. Restaurant & Menu

### Get Restaurants
- **Endpoint:** `GET /api/restaurants`
- **Query:** `?category=pizza&search=mozza&free_delivery=true`
- **Response:** `{ restaurants: [] }`

### Get Restaurant Detail
- **Endpoint:** `GET /api/restaurants/{id}`
- **Response:** `{ restaurant, menu_items: [] }`

### Get Menu Items
- **Endpoint:** `GET /api/restaurants/{id}/menu`
- **Response:** `{ menu_items: [] }`

---

## 4. Cart Management

### Get Cart
- **Endpoint:** `GET /api/cart`
- **Response:** `{ cart_items: [], restaurant, subtotal, delivery_fee, total }`

### Add to Cart
- **Endpoint:** `POST /api/cart/items`
- **Request:** `{ menu_item_id, quantity, special_instructions }`

### Update Cart Item
- **Endpoint:** `PUT /api/cart/items/{id}`
- **Request:** `{ quantity }`

### Remove from Cart
- **Endpoint:** `DELETE /api/cart/items/{id}`

### Clear Cart
- **Endpoint:** `DELETE /api/cart`

---

## 5. Order System

### Create Order
- **Endpoint:** `POST /api/orders`
- **Request:**
```json
{
  "address_id": "string",
  "payment_method": "stripe | cash",
  "special_instructions": "string",
  "stripe_payment_intent_id": "string (if stripe)"
}
```
- **Response:** `{ order }`

### Get User Orders
- **Endpoint:** `GET /api/orders`
- **Response:** `{ orders: [] }`

### Get Order Detail
- **Endpoint:** `GET /api/orders/{id}`
- **Response:** `{ order, items, restaurant, rating }`

### Order Status Updates
- Status flow: `pending → confirmed → preparing → on_the_way → delivered`

---

## 6. Payment (Stripe)

### Create Payment Intent
- **Endpoint:** `POST /api/payments/create-intent`
- **Request:** `{ amount, currency: "EUR" }`
- **Response:** `{ client_secret, payment_intent_id }`

### Confirm Payment
- **Endpoint:** `POST /api/payments/confirm`
- **Request:** `{ payment_intent_id }`

### Cash on Delivery
- No payment processing needed
- Order status set to `pending` until delivery

---

## 7. Rating System

### Submit Rating
- **Endpoint:** `POST /api/orders/{order_id}/rating`
- **Request:**
```json
{
  "restaurant_rating": 1-5,
  "delivery_rating": 1-5,
  "comment": "string (optional)"
}
```
- Only allowed after order is `delivered`

### Get Restaurant Ratings
- **Endpoint:** `GET /api/restaurants/{id}/ratings`
- **Response:** `{ ratings: [], average_rating, total_reviews }`

---

## 8. Database Models (MongoDB)

### User
```
{
  _id, email, password_hash, name, phone,
  google_id, avatar_url,
  preferred_language: "en|tr|ka|ru",
  created_at, updated_at
}
```

### Address
```
{
  _id, user_id, label, full_address, city, district,
  building, floor, apartment, instructions,
  latitude, longitude, is_default,
  created_at, updated_at
}
```

### Restaurant
```
{
  _id, name, name_ka, image, cuisine,
  rating, review_count, delivery_time, delivery_fee,
  discount, is_premium, is_new, category,
  is_active, created_at
}
```

### MenuItem
```
{
  _id, restaurant_id, name, name_translations,
  description, price, image, category,
  is_available, created_at
}
```

### Cart
```
{
  _id, user_id, restaurant_id,
  items: [{ menu_item_id, quantity, special_instructions }],
  updated_at
}
```

### Order
```
{
  _id, user_id, restaurant_id, address_id,
  items: [{ menu_item_id, name, price, quantity }],
  subtotal, delivery_fee, total,
  payment_method: "stripe|cash",
  payment_status: "pending|paid|failed",
  stripe_payment_intent_id,
  status: "pending|confirmed|preparing|on_the_way|delivered|cancelled",
  special_instructions,
  created_at, updated_at, delivered_at
}
```

### Rating
```
{
  _id, order_id, user_id, restaurant_id,
  restaurant_rating: 1-5,
  delivery_rating: 1-5,
  comment,
  created_at
}
```

---

## 9. Frontend Integration Points

### Mock Data to Replace
- `restaurants` array → `GET /api/restaurants`
- `menuItems` in modal → `GET /api/restaurants/{id}/menu`
- `locations` → User's saved addresses from `GET /api/addresses`

### New Components Needed
- `LoginModal` - Google + Email/Password
- `RegisterModal` - Email registration
- `AddressManager` - Add/Edit/Delete addresses
- `Checkout` - Payment selection + address
- `OrderHistory` - Past orders list
- `OrderDetail` - Single order + rating
- `RatingModal` - Star rating after delivery

### State Management
- AuthContext - User authentication state
- CartContext - Shopping cart state
- OrderContext - Current order state

---

## 10. Environment Variables

### Backend (.env)
```
MONGO_URL=<existing>
JWT_SECRET=<generate>
GOOGLE_CLIENT_ID=<from Google Console>
STRIPE_SECRET_KEY=<from Stripe Dashboard>
STRIPE_WEBHOOK_SECRET=<from Stripe Dashboard>
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=<existing>
REACT_APP_GOOGLE_CLIENT_ID=<same as backend>
REACT_APP_STRIPE_PUBLIC_KEY=<from Stripe Dashboard>
```
