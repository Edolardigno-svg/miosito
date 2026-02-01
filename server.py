from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date, time
import jwt
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
SECRET_KEY = os.environ.get('JWT_SECRET', 'barbershop-secret-key-2024')
ALGORITHM = \"HS256\"

# Password hashing
pwd_context = CryptContext(schemes=[\"bcrypt\"], deprecated=\"auto\")

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix=\"/api\")

# ==================== MODELS ====================

class UserBase(BaseModel):
    email: EmailStr
    name: str
    phone: str

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    model_config = ConfigDict(extra=\"ignore\")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    role: str = \"client\"  # \"client\" or \"admin\"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    phone: str
    role: str

class TokenResponse(BaseModel):
    token: str
    user: UserResponse

class ServiceBase(BaseModel):
    name: str
    description: str
    duration_minutes: int
    price: float

class ServiceCreate(ServiceBase):
    pass

class Service(ServiceBase):
    model_config = ConfigDict(extra=\"ignore\")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    is_active: bool = True

class BookingBase(BaseModel):
    date: str  # YYYY-MM-DD
    time_slot: str  # HH:MM
    service_ids: List[str]

class BookingCreate(BookingBase):
    pass

class Booking(BaseModel):
    model_config = ConfigDict(extra=\"ignore\")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    user_phone: str
    date: str
    time_slot: str
    service_ids: List[str]
    services: List[dict] = []
    total_price: float = 0.0
    total_duration: int = 0
    status: str = \"confirmed\"  # confirmed, cancelled
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TimeSlot(BaseModel):
    time: str
    available: bool

# ==================== HELPERS ====================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_token(user_id: str, role: str) -> str:
    payload = {
        \"user_id\": user_id,
        \"role\": role,
        \"exp\": datetime.now(timezone.utc).timestamp() + 86400 * 7  # 7 days
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get(\"user_id\")
        user = await db.users.find_one({\"id\": user_id}, {\"_id\": 0})
        if not user:
            raise HTTPException(status_code=401, detail=\"User not found\")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail=\"Token expired\")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail=\"Invalid token\")

async def get_admin_user(current_user: dict = Depends(get_current_user)):
    if current_user.get(\"role\") != \"admin\":
        raise HTTPException(status_code=403, detail=\"Admin access required\")
    return current_user

def generate_time_slots():
    \"\"\"Generate 30-minute time slots from 9:00 to 19:00\"\"\"
    slots = []
    start_hour = 9
    end_hour = 19
    for hour in range(start_hour, end_hour):
        slots.append(f\"{hour:02d}:00\")
        slots.append(f\"{hour:02d}:30\")
    return slots

ALL_TIME_SLOTS = generate_time_slots()

# ==================== AUTH ENDPOINTS ====================

@api_router.post(\"/auth/register\", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({\"email\": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail=\"Email already registered\")
    
    user = User(
        email=user_data.email,
        name=user_data.name,
        phone=user_data.phone,
        role=\"client\"
    )
    
    user_dict = user.model_dump()
    user_dict[\"password_hash\"] = hash_password(user_data.password)
    user_dict[\"created_at\"] = user_dict[\"created_at\"].isoformat()
    
    await db.users.insert_one(user_dict)
    
    token = create_token(user.id, user.role)
    return TokenResponse(
        token=token,
        user=UserResponse(
            id=user.id,
            email=user.email,
            name=user.name,
            phone=user.phone,
            role=user.role
        )
    )

@api_router.post(\"/auth/login\", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({\"email\": credentials.email}, {\"_id\": 0})
    if not user or not verify_password(credentials.password, user.get(\"password_hash\", \"\")):
        raise HTTPException(status_code=401, detail=\"Invalid email or password\")
    
    token = create_token(user[\"id\"], user[\"role\"])
    return TokenResponse(
        token=token,
        user=UserResponse(
            id=user[\"id\"],
            email=user[\"email\"],
            name=user[\"name\"],
            phone=user[\"phone\"],
            role=user[\"role\"]
        )
    )

@api_router.get(\"/auth/me\", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user[\"id\"],
        email=current_user[\"email\"],
        name=current_user[\"name\"],
        phone=current_user[\"phone\"],
        role=current_user[\"role\"]
    )

# ==================== SERVICES ENDPOINTS ====================

@api_router.get(\"/services\", response_model=List[Service])
async def get_services():
    services = await db.services.find({\"is_active\": True}, {\"_id\": 0}).to_list(100)
    return services

@api_router.post(\"/services\", response_model=Service)
async def create_service(service_data: ServiceCreate, admin: dict = Depends(get_admin_user)):
    service = Service(**service_data.model_dump())
    await db.services.insert_one(service.model_dump())
    return service

@api_router.put(\"/services/{service_id}\", response_model=Service)
async def update_service(service_id: str, service_data: ServiceCreate, admin: dict = Depends(get_admin_user)):
    existing = await db.services.find_one({\"id\": service_id}, {\"_id\": 0})
    if not existing:
        raise HTTPException(status_code=404, detail=\"Service not found\")
    
    updated = {**existing, **service_data.model_dump()}
    await db.services.update_one({\"id\": service_id}, {\"$set\": updated})
    return Service(**updated)

@api_router.delete(\"/services/{service_id}\")
async def delete_service(service_id: str, admin: dict = Depends(get_admin_user)):
    result = await db.services.update_one({\"id\": service_id}, {\"$set\": {\"is_active\": False}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail=\"Service not found\")
    return {\"message\": \"Service deleted\"}

# ==================== SLOTS ENDPOINTS ====================

@api_router.get(\"/slots/{date_str}\", response_model=List[TimeSlot])
async def get_available_slots(date_str: str):
    \"\"\"Get available time slots for a given date\"\"\"
    # Get all bookings for this date that are not cancelled
    bookings = await db.bookings.find(
        {\"date\": date_str, \"status\": \"confirmed\"},
        {\"_id\": 0}
    ).to_list(100)
    
    booked_slots = set(b[\"time_slot\"] for b in bookings)
    
    slots = []
    for slot in ALL_TIME_SLOTS:
        slots.append(TimeSlot(
            time=slot,
            available=slot not in booked_slots
        ))
    
    return slots

# ==================== BOOKINGS ENDPOINTS ====================

@api_router.post(\"/bookings\", response_model=Booking)
async def create_booking(booking_data: BookingCreate, current_user: dict = Depends(get_current_user)):
    # Check if slot is available
    existing = await db.bookings.find_one({
        \"date\": booking_data.date,
        \"time_slot\": booking_data.time_slot,
        \"status\": \"confirmed\"
    })
    if existing:
        raise HTTPException(status_code=400, detail=\"Time slot is already booked\")
    
    # Get services details
    services = await db.services.find(
        {\"id\": {\"$in\": booking_data.service_ids}, \"is_active\": True},
        {\"_id\": 0}
    ).to_list(100)
    
    if not services:
        raise HTTPException(status_code=400, detail=\"No valid services selected\")
    
    total_price = sum(s[\"price\"] for s in services)
    total_duration = sum(s[\"duration_minutes\"] for s in services)
    
    booking = Booking(
        user_id=current_user[\"id\"],
        user_name=current_user[\"name\"],
        user_phone=current_user[\"phone\"],
        date=booking_data.date,
        time_slot=booking_data.time_slot,
        service_ids=booking_data.service_ids,
        services=[{\"name\": s[\"name\"], \"price\": s[\"price\"]} for s in services],
        total_price=total_price,
        total_duration=total_duration
    )
    
    booking_dict = booking.model_dump()
    booking_dict[\"created_at\"] = booking_dict[\"created_at\"].isoformat()
    await db.bookings.insert_one(booking_dict)
    
    return booking

@api_router.get(\"/bookings/my\", response_model=List[Booking])
async def get_my_bookings(current_user: dict = Depends(get_current_user)):
    bookings = await db.bookings.find(
        {\"user_id\": current_user[\"id\"]},
        {\"_id\": 0}
    ).sort(\"date\", -1).to_list(100)
    
    for b in bookings:
        if isinstance(b.get(\"created_at\"), str):
            b[\"created_at\"] = datetime.fromisoformat(b[\"created_at\"])
    
    return bookings

@api_router.delete(\"/bookings/{booking_id}\")
async def cancel_booking(booking_id: str, current_user: dict = Depends(get_current_user)):
    booking = await db.bookings.find_one({\"id\": booking_id}, {\"_id\": 0})
    if not booking:
        raise HTTPException(status_code=404, detail=\"Booking not found\")
    
    # Only owner or admin can cancel
    if booking[\"user_id\"] != current_user[\"id\"] and current_user[\"role\"] != \"admin\":
        raise HTTPException(status_code=403, detail=\"Not authorized\")
    
    await db.bookings.update_one({\"id\": booking_id}, {\"$set\": {\"status\": \"cancelled\"}})
    return {\"message\": \"Booking cancelled\"}

# ==================== ADMIN ENDPOINTS ====================

@api_router.get(\"/admin/bookings\", response_model=List[Booking])
async def get_all_bookings(date_filter: Optional[str] = None, admin: dict = Depends(get_admin_user)):
    query = {}
    if date_filter:
        query[\"date\"] = date_filter
    
    bookings = await db.bookings.find(query, {\"_id\": 0}).sort(\"date\", -1).to_list(500)
    
    for b in bookings:
        if isinstance(b.get(\"created_at\"), str):
            b[\"created_at\"] = datetime.fromisoformat(b[\"created_at\"])
    
    return bookings

@api_router.get(\"/admin/stats\")
async def get_stats(admin: dict = Depends(get_admin_user)):
    today = datetime.now(timezone.utc).strftime(\"%Y-%m-%d\")
    
    total_bookings = await db.bookings.count_documents({\"status\": \"confirmed\"})
    today_bookings = await db.bookings.count_documents({\"date\": today, \"status\": \"confirmed\"})
    total_users = await db.users.count_documents({\"role\": \"client\"})
    
    # Revenue calculation
    pipeline = [
        {\"$match\": {\"status\": \"confirmed\"}},
        {\"$group\": {\"_id\": None, \"total\": {\"$sum\": \"$total_price\"}}}
    ]
    revenue_result = await db.bookings.aggregate(pipeline).to_list(1)
    total_revenue = revenue_result[0][\"total\"] if revenue_result else 0
    
    return {
        \"total_bookings\": total_bookings,
        \"today_bookings\": today_bookings,
        \"total_users\": total_users,
        \"total_revenue\": total_revenue
    }

# ==================== SEED DATA ====================

@api_router.post(\"/seed\")
async def seed_data():
    \"\"\"Seed initial services and admin user\"\"\"
    # Check if already seeded
    admin_exists = await db.users.find_one({\"email\": \"admin@barbershop.com\"})
    if admin_exists:
        return {\"message\": \"Already seeded\"}
    
    # Create admin user
    admin = User(
        email=\"admin@barbershop.com\",
        name=\"Admin\",
        phone=\"+39 000 000 0000\",
        role=\"admin\"
    )
    admin_dict = admin.model_dump()
    admin_dict[\"password_hash\"] = hash_password(\"admin123\")
    admin_dict[\"created_at\"] = admin_dict[\"created_at\"].isoformat()
    await db.users.insert_one(admin_dict)
    
    # Create services
    services = [
        Service(name=\"Taglio Capelli\", description=\"Taglio classico maschile\", duration_minutes=30, price=20.0),
        Service(name=\"Taglio + Barba\", description=\"Taglio capelli e sistemazione barba\", duration_minutes=45, price=30.0),
        Service(name=\"Barba\", description=\"Rasatura e modellatura barba\", duration_minutes=20, price=15.0),
        Service(name=\"Shampoo\", description=\"Lavaggio e massaggio\", duration_minutes=15, price=8.0),
        Service(name=\"Trattamento Completo\", description=\"Taglio, barba, shampoo e styling\", duration_minutes=60, price=45.0),
    ]
    
    for service in services:
        await db.services.insert_one(service.model_dump())
    
    return {\"message\": \"Seed completed\", \"admin_email\": \"admin@barbershop.com\", \"admin_password\": \"admin123\"}

@api_router.get(\"/\")
async def root():
    return {\"message\": \"Barbershop Booking API\"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=[\"*\"],
    allow_headers=[\"*\"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event(\"shutdown\")
async def shutdown_db_client():
    client.close()