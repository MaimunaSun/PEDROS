from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import MenuCategory

from fastapi import HTTPException
from app.models import MenuItem, StoreAvailability, Store
from app.schemas.menu import AvailabilityUpdate

router = APIRouter(
    prefix="/api/menu",
    tags=["Menu"]
)


# Database session dependency
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# Retrieve all menu categories
@router.get("/categories")
def get_menu_categories(db: Session = Depends(get_db)):

    categories = db.query(MenuCategory).order_by(
        MenuCategory.category_id
    ).all()

    return [
        {
            "category_id": category.category_id,
            "category_name": category.category_name
        }
        for category in categories
    ]

# Retrieve menu items for a specific store
@router.get("/{store_id}")
def get_store_menu(
    store_id: int,
    db: Session = Depends(get_db)
):

    # Check whether the requested store exists
    store = db.query(Store).filter(
        Store.store_id == store_id,
        Store.is_active == True
    ).first()

    if not store:
        raise HTTPException(
            status_code=404,
            detail="Store not found or inactive"
        )

    # Retrieve active menu items and their availability
    menu_items = (
        db.query(
            MenuItem,
            MenuCategory.category_name,
            StoreAvailability.is_available
        )
        .join(
            MenuCategory,
            MenuItem.category_id == MenuCategory.category_id
        )
        .join(
            StoreAvailability,
            MenuItem.menu_item_id == StoreAvailability.menu_item_id
        )
        .filter(
            StoreAvailability.store_id == store_id,
            MenuItem.is_active == True
        )
        .order_by(
            MenuItem.category_id,
            MenuItem.menu_item_id
        )
        .all()
    )

    return {
        "store_id": store.store_id,
        "store_name": store.store_name,
        "menu": [
            {
                "menu_item_id": item.menu_item_id,
                "category_name": category_name,
                "item_name": item.item_name,
                "description": item.description,
                "price": item.price,
                "is_available": is_available
            }
            for item, category_name, is_available in menu_items
        ]
    }

# Update menu item availability for a specific store
@router.patch("/{store_id}/{menu_item_id}/availability")
def update_menu_availability(
    store_id: int,
    menu_item_id: int,
    availability_update: AvailabilityUpdate,
    db: Session = Depends(get_db)
):

    # Check whether the store exists
    store = db.query(Store).filter(
        Store.store_id == store_id,
        Store.is_active == True
    ).first()

    if not store:
        raise HTTPException(
            status_code=404,
            detail="Store not found or inactive"
        )

    # Find the availability record for this store and menu item
    availability = db.query(StoreAvailability).filter(
        StoreAvailability.store_id == store_id,
        StoreAvailability.menu_item_id == menu_item_id
    ).first()

    if not availability:
        raise HTTPException(
            status_code=404,
            detail="Menu item availability record not found"
        )

    # Update availability
    availability.is_available = availability_update.is_available

    db.commit()
    db.refresh(availability)

    return {
        "message": "Menu item availability updated successfully",
        "store_name": store.store_name,
        "menu_item_id": menu_item_id,
        "is_available": availability.is_available
    }