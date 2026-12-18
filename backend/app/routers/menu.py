from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import MenuCategory

from fastapi import HTTPException
from app.models import MenuItem, StoreAvailability, Store
from app.schemas.menu import (
    AvailabilityUpdate,
    CategoryCreate,
    CategoryUpdate,
    MenuItemCreate,
    MenuItemUpdate,
    MenuItemPartialUpdate
)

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

# Retrieve all active menu items in a specific category
@router.get("/categories/{category_id}/items")
def get_menu_items_by_category(
    category_id: int,
    db: Session = Depends(get_db)
):
    # Check whether the category exists
    category = db.query(MenuCategory).filter(
        MenuCategory.category_id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    # Retrieve active menu items belonging to the category
    menu_items = db.query(MenuItem).filter(
        MenuItem.category_id == category_id,
        MenuItem.is_active == True
    ).order_by(
        MenuItem.menu_item_id
    ).all()

    return {
        "category_id": category.category_id,
        "category_name": category.category_name,
        "items": [
            {
                "menu_item_id": item.menu_item_id,
                "item_name": item.item_name,
                "description": item.description,
                "price": item.price,
                "image_url": item.image_url
            }
            for item in menu_items
        ]
    }

# Create a new shared menu category
@router.post("/categories")
def create_menu_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db)
):
    category_name = category_data.category_name.strip()

    if not category_name:
        raise HTTPException(
            status_code=400,
            detail="Category name cannot be empty"
        )

    existing_category = db.query(MenuCategory).filter(
        MenuCategory.category_name.ilike(category_name)
    ).first()

    if existing_category:
        raise HTTPException(
            status_code=409,
            detail="A category with this name already exists"
        )

    category = MenuCategory(
        category_name=category_name
    )

    db.add(category)
    db.commit()
    db.refresh(category)

    return {
        "message": "Category created successfully",
        "category_id": category.category_id,
        "category_name": category.category_name
    }
# Update a shared menu category
@router.put("/categories/{category_id}")
def update_menu_category(
    category_id: int,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db)
):
    category = db.query(MenuCategory).filter(
        MenuCategory.category_id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    category_name = category_data.category_name.strip()

    if not category_name:
        raise HTTPException(
            status_code=400,
            detail="Category name cannot be empty"
        )

    existing_category = db.query(MenuCategory).filter(
        MenuCategory.category_name.ilike(category_name),
        MenuCategory.category_id != category_id
    ).first()

    if existing_category:
        raise HTTPException(
            status_code=409,
            detail="A category with this name already exists"
        )

    category.category_name = category_name

    db.commit()
    db.refresh(category)

    return {
        "message": "Category updated successfully",
        "category_id": category.category_id,
        "category_name": category.category_name
    }

# Delete a shared menu category
@router.delete("/categories/{category_id}")
def delete_menu_category(
    category_id: int,
    db: Session = Depends(get_db)
):
    category = db.query(MenuCategory).filter(
        MenuCategory.category_id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    if category.menu_items:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete a category that contains menu items. Move or remove its menu items first."
        )

    db.delete(category)
    db.commit()

    return {
        "message": "Category deleted successfully",
        "category_id": category_id
    }

# Create a new shared menu item
@router.post("/items")
def create_menu_item(
    item_data: MenuItemCreate,
    db: Session = Depends(get_db)
):
    # Check whether the category exists
    category = db.query(MenuCategory).filter(
        MenuCategory.category_id == item_data.category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    # Check whether an item with the same name already exists
    existing_item = db.query(MenuItem).filter(
        MenuItem.item_name.ilike(item_data.item_name.strip()),
        MenuItem.is_active == True
    ).first()

    if existing_item:
        raise HTTPException(
            status_code=409,
            detail="A menu item with this name already exists"
        )

    # Create the shared menu item
    menu_item = MenuItem(
        category_id=item_data.category_id,
        item_name=item_data.item_name.strip(),
        description=item_data.description,
        price=item_data.price,
        image_url=item_data.image_url,
        is_active=True
    )

    db.add(menu_item)
    db.flush()

    # Create availability records for all active stores
    active_stores = db.query(Store).filter(
        Store.is_active == True
    ).all()

    for store in active_stores:
        availability = StoreAvailability(
            store_id=store.store_id,
            menu_item_id=menu_item.menu_item_id,
            is_available=True
        )
        db.add(availability)

    db.commit()
    db.refresh(menu_item)

    return {
        "message": "Menu item created successfully",
        "menu_item_id": menu_item.menu_item_id,
        "item_name": menu_item.item_name,
        "category_id": menu_item.category_id,
        "price": menu_item.price,
        "availability_created_for": [
            store.store_name for store in active_stores
        ]
    }

# Update an existing shared menu item
@router.put("/items/{menu_item_id}")
def update_menu_item(
    menu_item_id: int,
    item_data: MenuItemUpdate,
    db: Session = Depends(get_db)
):
    # Find the menu item
    menu_item = db.query(MenuItem).filter(
        MenuItem.menu_item_id == menu_item_id,
        MenuItem.is_active == True
    ).first()

    if not menu_item:
        raise HTTPException(
            status_code=404,
            detail="Menu item not found or inactive"
        )

    # Check for duplicate item names
    existing_item = db.query(MenuItem).filter(
        MenuItem.item_name.ilike(item_data.item_name.strip()),
        MenuItem.menu_item_id != menu_item_id,
        MenuItem.is_active == True
    ).first()

    if existing_item:
        raise HTTPException(
            status_code=409,
            detail="A menu item with this name already exists"
        )

    # Update shared menu information
    menu_item.item_name = item_data.item_name.strip()
    menu_item.description = item_data.description
    menu_item.price = item_data.price
    menu_item.image_url = item_data.image_url

    db.commit()
    db.refresh(menu_item)

    return {
        "message": "Menu item updated successfully",
        "menu_item_id": menu_item.menu_item_id,
        "item_name": menu_item.item_name,
        "category_id": menu_item.category_id,
        "description": menu_item.description,
        "price": menu_item.price,
        "image_url": menu_item.image_url
    }
# Deactivate a shared menu item
@router.delete("/items/{menu_item_id}")
def delete_menu_item(
    menu_item_id: int,
    db: Session = Depends(get_db)
):
    # Find the active menu item
    menu_item = db.query(MenuItem).filter(
        MenuItem.menu_item_id == menu_item_id,
        MenuItem.is_active == True
    ).first()

    if not menu_item:
        raise HTTPException(
            status_code=404,
            detail="Menu item not found or already deleted"
        )

    # Deactivate the item instead of permanently deleting it
    menu_item.is_active = False

    # Make it unavailable at every store
    db.query(StoreAvailability).filter(
        StoreAvailability.menu_item_id == menu_item_id
    ).update(
        {StoreAvailability.is_available: False},
        synchronize_session=False
    )

    db.commit()

    return {
        "message": "Menu item deleted successfully",
        "menu_item_id": menu_item_id,
        "item_name": menu_item.item_name,
        "is_active": False
    }

# Partially update a shared menu item
@router.patch("/items/{menu_item_id}")
def partially_update_menu_item(
    menu_item_id: int,
    item_data: MenuItemPartialUpdate,
    db: Session = Depends(get_db)
):
    # Find the active menu item
    menu_item = db.query(MenuItem).filter(
        MenuItem.menu_item_id == menu_item_id,
        MenuItem.is_active == True
    ).first()

    if not menu_item:
        raise HTTPException(
            status_code=404,
            detail="Menu item not found or inactive"
        )

    # Retrieve only fields explicitly supplied in the request
    update_data = item_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

    # Validate the item name if it is being changed
    if "item_name" in update_data:
        item_name = update_data["item_name"].strip()

        if not item_name:
            raise HTTPException(
                status_code=400,
                detail="Item name cannot be empty"
            )

        existing_item = db.query(MenuItem).filter(
            MenuItem.item_name.ilike(item_name),
            MenuItem.menu_item_id != menu_item_id,
            MenuItem.is_active == True
        ).first()

        if existing_item:
            raise HTTPException(
                status_code=409,
                detail="A menu item with this name already exists"
            )

        update_data["item_name"] = item_name

    # Apply only the supplied changes
    for field, value in update_data.items():
        setattr(menu_item, field, value)

    db.commit()
    db.refresh(menu_item)

    return {
        "message": "Menu item updated successfully",
        "menu_item_id": menu_item.menu_item_id,
        "category_id": menu_item.category_id,
        "item_name": menu_item.item_name,
        "description": menu_item.description,
        "price": menu_item.price,
        "image_url": menu_item.image_url
    }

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