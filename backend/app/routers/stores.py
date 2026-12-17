from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Store


router = APIRouter(
    prefix="/api/stores",
    tags=["Stores"]
)


# Database session dependency
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# Retrieve all active stores
@router.get("/")
def get_stores(db: Session = Depends(get_db)):

    stores = db.query(Store).filter(
        Store.is_active == True
    ).all()

    return [
        {
            "store_id": store.store_id,
            "store_name": store.store_name,
            "location": store.location
        }
        for store in stores
    ]