from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, crud, database

router = APIRouter(prefix="/organisers", tags=["organisers"])

@router.get("/my-events/{organiser_roll_no}", response_model=list[schemas.Event])
def get_organiser_events(organiser_roll_no: str, db: Session = Depends(database.get_db)):
    organiser = crud.get_user_by_roll_no(db, organiser_roll_no)
    if not organiser or organiser.role != schemas.UserRole.ORGANISER.value:
        raise HTTPException(status_code=404, detail="Organiser not found")
    
    return crud.get_organiser_events(db, organiser.id)

@router.post("/{event_id}/complete")
def mark_event_complete(event_id: int, organiser_roll_no: str, db: Session = Depends(database.get_db)):
    organiser = crud.get_user_by_roll_no(db, organiser_roll_no)
    if not organiser or organiser.role != schemas.UserRole.ORGANISER.value:
        raise HTTPException(status_code=404, detail="Organiser not found")
    
    event = crud.get_event_by_id(db, event_id)
    if not event or event.organiser_id != organiser.id:
        raise HTTPException(status_code=404, detail="Event not found or access denied")
    
    event.status = schemas.EventStatus.COMPLETED.value
    db.commit()
    db.refresh(event)
    return {"message": "Event marked as completed"}
