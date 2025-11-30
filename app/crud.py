from sqlalchemy.orm import Session
from sqlalchemy import and_
from . import models, schemas
from datetime import datetime
import hashlib

def get_password_hash(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        **user.dict(exclude={"password"}),
        password_hash=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_user_by_roll_no(db: Session, roll_no: str):
    return db.query(models.User).filter(models.User.roll_no == roll_no).first()

def authenticate_user(db: Session, roll_no: str, password: str):
    user = get_user_by_roll_no(db, roll_no)
    if not user or user.password_hash != get_password_hash(password):
        return False
    return user

def get_users_by_role(db: Session, role: schemas.UserRole):
    return db.query(models.User).filter(
        models.User.role == role, 
        models.User.is_active == True
    ).all()

def create_event(db: Session, event: schemas.EventCreate, organiser_id: int):
    db_event = models.Event(**event.dict(), organiser_id=organiser_id)
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

def get_event_by_id(db: Session, event_id: int):
    return db.query(models.Event).filter(models.Event.id == event_id).first()

def get_events_by_status(db: Session, status: str = None):
    query = db.query(models.Event)
    if status:
        query = query.filter(models.Event.status == status)
    return query.order_by(models.Event.event_date.desc()).all()

def get_pending_events(db: Session):
    return db.query(models.Event).filter(
        models.Event.status == schemas.EventStatus.PENDING
    ).order_by(models.Event.created_at).all()

def update_event(db: Session, event_id: int, status: str, approver_id: int = None):
    event = get_event_by_id(db, event_id)
    if event:
        event.status = status
        if approver_id:
            event.faculty_approver_id = approver_id
        if status == schemas.EventStatus.APPROVED.value:
            event.approved_at = datetime.utcnow()
        db.commit()
        db.refresh(event)
    return event

def create_registration(db: Session, registration: schemas.RegistrationCreate, student_id: int):
    # Check if event exists and is approved
    event = get_event_by_id(db, registration.event_id)
    if not event or event.status != schemas.EventStatus.APPROVED.value:
        return None
    
    # Check max participants
    current_count = db.query(models.Registration).filter(
        models.Registration.event_id == registration.event_id
    ).count()
    
    if current_count >= event.max_participants:
        return None
    
    db_registration = models.Registration(
        **registration.dict(), 
        student_id=student_id
    )
    db.add(db_registration)
    db.commit()
    db.refresh(db_registration)
    return db_registration

def get_student_registrations(db: Session, student_id: int):
    return db.query(models.Registration).filter(
        models.Registration.student_id == student_id
    ).all()

def get_event_registrations(db: Session, event_id: int):
    return db.query(models.Registration).filter(
        models.Registration.event_id == event_id
    ).all()

def get_organiser_events(db: Session, organiser_id: int):
    return db.query(models.Event).filter(
        models.Event.organiser_id == organiser_id
    ).order_by(models.Event.event_date.desc()).all()
