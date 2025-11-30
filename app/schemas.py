from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional
from enum import Enum

class UserRole(str, Enum):
    STUDENT = "student"
    FACULTY = "faculty"
    ORGANISER = "organiser"

class EventStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    COMPLETED = "completed"

class RegistrationRole(str, Enum):
    PARTICIPANT = "participant"
    ORGANISER = "organiser"

class RegistrationStatus(str, Enum):
    REGISTERED = "registered"
    ATTENDED = "attended"
    CERTIFIED = "certified"

# User Schemas
class UserBase(BaseModel):
    roll_no: str
    name: str
    email: EmailStr
    role: UserRole

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    roll_no: str
    password: str

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    organiser_id: Optional[str] = None
    
    class Config:
        from_attributes = True

# Event Schemas
class EventBase(BaseModel):
    title: str
    description: str
    event_date: datetime
    venue: str
    max_participants: int

class EventCreate(EventBase):
    pass

class EventUpdate(BaseModel):
    status: EventStatus
    approved_at: Optional[datetime] = None

class Event(EventBase):
    id: int
    organiser_id: int
    faculty_approver_id: Optional[int]
    status: EventStatus
    created_at: datetime
    approved_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# Registration Schemas
class RegistrationBase(BaseModel):
    event_id: int
    role: RegistrationRole = RegistrationRole.PARTICIPANT

class RegistrationCreate(RegistrationBase):
    pass

class Registration(RegistrationBase):
    id: int
    student_id: int
    status: RegistrationStatus
    registered_at: datetime
    
    class Config:
        from_attributes = True

# Response Models
class Token(BaseModel):
    access_token: str
    token_type: str
