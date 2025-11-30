from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import schemas, crud, database

router = APIRouter(prefix="/students", tags=["students"])

@router.post("/request-event")
def request_event_approval(
    event: schemas.EventCreate,
    student_roll_no: str,
    db: Session = Depends(database.get_db)
):
    student = crud.get_user_by_roll_no(db, student_roll_no)
    if not student or student.role != schemas.UserRole.STUDENT.value:
        raise HTTPException(status_code=404, detail="Student not found")
    
    return crud.create_event(db, event, student.id)

@router.post("/register-event", response_model=schemas.Registration)
def register_for_event(
    registration: schemas.RegistrationCreate,
    student_roll_no: str,
    db: Session = Depends(database.get_db)
):
    student = crud.get_user_by_roll_no(db, student_roll_no)
    if not student or student.role != schemas.UserRole.STUDENT.value:
        raise HTTPException(status_code=404, detail="Student not found")
    
    registration_result = crud.create_registration(db, registration, student.id)
    if not registration_result:
        raise HTTPException(
            status_code=400, 
            detail="Event not approved or registration full"
        )
    
    return registration_result

@router.get("/my-registrations")
def get_my_registrations(
    student_roll_no: str,
    db: Session = Depends(database.get_db)
):
    student = crud.get_user_by_roll_no(db, student_roll_no)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return crud.get_student_registrations(db, student.id)
