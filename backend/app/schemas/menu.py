from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from decimal import Decimal


# Request to update menu item availability
class AvailabilityUpdate(BaseModel):
    is_available: bool


# Request to create a menu category
class CategoryCreate(BaseModel):
    category_name: str = Field(min_length=1, max_length=100)


# Request to update a menu category
class CategoryUpdate(BaseModel):
    category_name: str = Field(min_length=1, max_length=100)


# Request to create a menu item
class MenuItemCreate(BaseModel):
    category_id: int
    item_name: str = Field(min_length=1, max_length=150)
    description: Optional[str] = None
    price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    image_url: Optional[str] = Field(default=None, max_length=500)


# Request to update a menu item
class MenuItemUpdate(BaseModel):
    item_name: str = Field(min_length=1, max_length=150)
    description: Optional[str] = None
    price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    image_url: Optional[str] = Field(default=None, max_length=500)

# Request to partially update a menu item
class MenuItemPartialUpdate(BaseModel):
    item_name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=150
    )
    description: Optional[str] = None
    price: Optional[Decimal] = Field(
        default=None,
        gt=0,
        max_digits=10,
        decimal_places=2
    )
    image_url: Optional[str] = Field(
        default=None,
        max_length=500
    )