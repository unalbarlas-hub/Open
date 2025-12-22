from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum
import uuid

# Enums
class PaymentMethod(str, Enum):
    STRIPE = "stripe"
    CASH = "cash"

class PaymentStatus(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    FAILED = "failed"

class OrderStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PREPARING = "preparing"
    ON_THE_WAY = "on_the_way"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class AddressLabel(str, Enum):
    HOME = "home"
    WORK = "work"
    OTHER = "other"

# User Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class GoogleAuthRequest(BaseModel):
    token: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    phone: Optional[str] = None
    google_id: Optional[str] = None
    avatar_url: Optional[str] = None
    preferred_language: str = "en"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class AuthResponse(BaseModel):
    user: User
    access_token: str
    refresh_token: str

# Courier Models
class CourierStatus(str, Enum):
    OFFLINE = "offline"
    ONLINE = "online"
    BUSY = "busy"

class CourierCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: str
    vehicle_type: str = "motorcycle"  # motorcycle, bicycle, car

class Courier(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    phone: str
    vehicle_type: str = "motorcycle"
    status: CourierStatus = CourierStatus.OFFLINE
    current_latitude: Optional[float] = None
    current_longitude: Optional[float] = None
    total_deliveries: int = 0
    total_earnings: float = 0.0
    rating: float = 5.0
    is_verified: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class CourierAuthResponse(BaseModel):
    courier: Courier
    access_token: str
    refresh_token: str

class CourierLocationUpdate(BaseModel):
    latitude: float
    longitude: float

# Restaurant Admin Models
class RestaurantAdminCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: str
    restaurant_id: str

class RestaurantAdmin(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    phone: str
    restaurant_id: str
    role: str = "admin"  # admin, manager, staff
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

class RestaurantAdminAuthResponse(BaseModel):
    admin: RestaurantAdmin
    restaurant: Optional[Any] = None
    access_token: str
    refresh_token: str

# Address Models
class AddressCreate(BaseModel):
    label: AddressLabel = AddressLabel.HOME
    full_address: str
    city: str = "Batumi"
    district: Optional[str] = None
    building: Optional[str] = None
    floor: Optional[str] = None
    apartment: Optional[str] = None
    instructions: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_default: bool = False

class Address(AddressCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# Restaurant Models
class Restaurant(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    name_ka: Optional[str] = None
    image: str
    cuisine: Dict[str, str]  # {en, tr, ka, ru}
    rating: float = 0.0
    review_count: int = 0
    delivery_time: str
    delivery_fee: float
    discount: Optional[str] = None
    is_premium: bool = False
    is_new: bool = False
    category: str
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

class MenuItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    restaurant_id: str
    name: Dict[str, str]  # {en, tr, ka, ru}
    description: str
    price: float
    image: str
    category: Optional[str] = None
    is_available: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Cart Models
class CartItemCreate(BaseModel):
    menu_item_id: str
    quantity: int = 1
    special_instructions: Optional[str] = None

class CartItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    menu_item_id: str
    menu_item: Optional[MenuItem] = None
    quantity: int
    special_instructions: Optional[str] = None

class Cart(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    restaurant_id: Optional[str] = None
    restaurant: Optional[Restaurant] = None
    items: List[CartItem] = []
    subtotal: float = 0.0
    delivery_fee: float = 0.0
    total: float = 0.0
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# Order Models
class OrderCreate(BaseModel):
    address_id: str
    payment_method: PaymentMethod
    special_instructions: Optional[str] = None
    stripe_payment_intent_id: Optional[str] = None

class OrderItem(BaseModel):
    menu_item_id: str
    name: str
    price: float
    quantity: int

class Order(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    restaurant_id: str
    restaurant: Optional[Restaurant] = None
    address_id: str
    address: Optional[Address] = None
    items: List[OrderItem]
    subtotal: float
    delivery_fee: float
    total: float
    payment_method: PaymentMethod
    payment_status: PaymentStatus = PaymentStatus.PENDING
    stripe_payment_intent_id: Optional[str] = None
    status: OrderStatus = OrderStatus.PENDING
    special_instructions: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    delivered_at: Optional[datetime] = None

# Rating Models
class RatingCreate(BaseModel):
    restaurant_rating: int = Field(ge=1, le=5)
    delivery_rating: int = Field(ge=1, le=5)
    comment: Optional[str] = None

class Rating(RatingCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_id: str
    user_id: str
    restaurant_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Vehicle Rental Models
class VehicleType(str, Enum):
    CAR = "car"
    MOTORCYCLE = "motorcycle"
    SCOOTER = "scooter"

class RentalDuration(str, Enum):
    HOURLY = "hourly"
    DAILY = "daily"

class Vehicle(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    name_translations: Dict[str, str]  # {en, tr, ka, ru}
    type: VehicleType
    image: str
    brand: str
    model: str
    year: int
    seats: int
    transmission: str  # "automatic" or "manual"
    fuel_type: str
    hourly_rate: float
    daily_rate: float
    rating: float = 0.0
    review_count: int = 0
    is_available: bool = True
    features: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)

class VehicleRentalCreate(BaseModel):
    vehicle_id: str
    address_id: str
    duration_type: RentalDuration
    duration_value: int  # hours or days
    start_date: datetime
    payment_method: PaymentMethod
    stripe_payment_intent_id: Optional[str] = None

class VehicleRental(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    vehicle_id: str
    vehicle: Optional[Vehicle] = None
    address_id: str
    address: Optional[Address] = None
    duration_type: RentalDuration
    duration_value: int
    start_date: datetime
    end_date: datetime
    total_price: float
    payment_method: PaymentMethod
    payment_status: PaymentStatus = PaymentStatus.PENDING
    stripe_payment_intent_id: Optional[str] = None
    status: str = "pending"  # pending, confirmed, active, completed, cancelled
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Payment Models
class PaymentIntentCreate(BaseModel):
    amount: float
    currency: str = "EUR"

class PaymentIntentResponse(BaseModel):
    client_secret: str
    payment_intent_id: str



# Registration Models
class CourierRegistration(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: str
    vehicle_type: str  # motorcycle, car, bicycle, scooter
    vehicle_plate: Optional[str] = None
    id_number: str
    address: str

class RestaurantRegistration(BaseModel):
    restaurant_name: str
    restaurant_name_ka: Optional[str] = None
    cuisine_type: str
    category: Optional[str] = "other"
    address: str
    phone: str
    image_url: Optional[str] = None
    delivery_fee: Optional[float] = 5.0
    admin_name: str
    admin_email: EmailStr
    admin_password: str

# Menu Extras Models
class MenuExtraCreate(BaseModel):
    restaurant_id: str
    menu_item_id: Optional[str] = None  # If None, applies to all items
    name: str
    name_translations: Optional[dict] = {}
    price: float = 0  # 0 means free
    category: str = "sauce"  # sauce, topping, side, drink, extra

class MenuExtra(BaseModel):
    id: str
    restaurant_id: str
    menu_item_id: Optional[str] = None
    name: str
    name_translations: dict = {}
    price: float
    is_free: bool
    category: str
    is_available: bool = True
    created_at: str

class MenuRemovable(BaseModel):
    id: str
    menu_item_id: str
    name: str
    name_translations: dict = {}
