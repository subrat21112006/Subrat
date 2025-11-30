from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from .. import schemas, crud, database

router = APIRouter(prefix="/events", tags=["events"])

@router.get("/", response_model=list[schemas.Event])
def get_events(
    status: Optional[schemas.EventStatus] = None,
    db: Session = Depends(database.get_db)
):
    return crud.get_events_by_status(db, status.value if status else None)

@router.get("/{event_id}", response_model=schemas.Event)
def get_event(event_id: int, db: Session = Depends(database.get_db)):
    event = crud.get_event_by_id(db, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

@router.get("/{event_id}/registrations")
def get_event_registrations(event_id: int, db: Session = Depends(database.get_db)):
    registrations = crud.get_event_registrations(db, event_id)
    return registrations
