from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Text, Float
from sqlalchemy.orm import relationship
from .database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    roll_no = Column(String(20), unique=True, index=True)
    name = Column(String(100), index=True)
    email = Column(String(100), unique=True, index=True)
    role = Column(String(20), index=True)  # 'student', 'faculty', 'organiser'
    organiser_id = Column(String(50), unique=True, nullable=True)
    password_hash = Column(String(255))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Explicit foreign_keys here
    organised_events = relationship(
        "Event",
        back_populates="organiser",
        foreign_keys="Event.organiser_id",
    )
    approved_events = relationship(
        "Event",
        back_populates="approver",
        foreign_keys="Event.faculty_approver_id",
    )
    
    registrations = relationship("Registration", back_populates="student")


class Event(Base):
    __tablename__ = "events"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), index=True)
    description = Column(Text)
    event_date = Column(DateTime)
    venue = Column(String(200))
    max_participants = Column(Integer, default=100)
    organiser_id = Column(Integer, ForeignKey("users.id"))
    faculty_approver_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    status = Column(String(20), default="pending")  # pending, approved, rejected, completed
    created_at = Column(DateTime, default=datetime.utcnow)
    approved_at = Column(DateTime, nullable=True)
    
    organiser = relationship(
        "User",
        back_populates="organised_events",
        foreign_keys=[organiser_id],
    )
    approver = relationship(
        "User",
        back_populates="approved_events",
        foreign_keys=[faculty_approver_id],
    )
    
    registrations = relationship("Registration", back_populates="event")


class Registration(Base):
    __tablename__ = "registrations"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"))
    student_id = Column(Integer, ForeignKey("users.id"))
    role = Column(String(20), default="participant")  # participant, organiser
    status = Column(String(20), default="registered")  # registered, attended, certified
    registered_at = Column(DateTime, default=datetime.utcnow)
    
    event = relationship("Event", back_populates="registrations")
    student = relationship("User", back_populates="registrations")
