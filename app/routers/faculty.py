from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, crud, database

router = APIRouter(prefix="/faculty", tags=["faculty"])

@router.get("/pending-events")
def get_pending_events(db: Session = Depends(database.get_db)):
    return crud.get_pending_events(db)

@router.post("/approve-event/{event_id}", response_model=schemas.Event)
def approve_event(
    event_id: int,
    faculty_roll_no: str,
    db: Session = Depends(database.get_db)
):
    faculty = crud.get_user_by_roll_no(db, faculty_roll_no)
    if not faculty or faculty.role != schemas.UserRole.FACULTY.value:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    event = crud.update_event(db, event_id, schemas.EventStatus.APPROVED.value, faculty.id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

@router.post("/reject-event/{event_id}")
def reject_event(
    event_id: int,
    faculty_roll_no: str,
    db: Session = Depends(database.get_db)
):
    faculty = crud.get_user_by_roll_no(db, faculty_roll_no)
    if not faculty or faculty.role != schemas.UserRole.FACULTY.value:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    event = crud.update_event(db, event_id, schemas.EventStatus.REJECTED.value)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"message": "Event rejected", "event": event}

@router.post("/create-event", response_model=schemas.Event)
def create_faculty_event(
    event: schemas.EventCreate,
    faculty_roll_no: str,
    db: Session = Depends(database.get_db)
):
    faculty = crud.get_user_by_roll_no(db, faculty_roll_no)
    if not faculty or faculty.role != schemas.UserRole.FACULTY.value:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    # Faculty events are auto-approved
    event_data = schemas.EventCreate(
        **event.dict(),
        status=schemas.EventStatus.APPROVED.value
    )
    return crud.create_event(db, event_data, faculty.id)
