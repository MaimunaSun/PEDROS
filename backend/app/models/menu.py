from sqlalchemy import Column, Integer, String, Text, Boolean, Numeric, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy import UniqueConstraint

from app.database import Base


# Menu Categories Table
class MenuCategory(Base):
    __tablename__ = "menu_categories"

    category_id = Column(Integer, primary_key=True, index=True)

    category_name = Column(
        String(100),
        unique=True,
        nullable=False
    )

    # One category can have multiple menu items
    menu_items = relationship(
        "MenuItem",
        back_populates="category"
    )


# Menu Items Table
class MenuItem(Base):
    __tablename__ = "menu_items"

    menu_item_id = Column(Integer, primary_key=True, index=True)

    category_id = Column(
        Integer,
        ForeignKey("menu_categories.category_id"),
        nullable=False
    )

    item_name = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)

    price = Column(Numeric(10, 2), nullable=False)

    image_url = Column(String(500), nullable=True)

    is_active = Column(Boolean, default=True, nullable=False)

    # Each menu item belongs to one category
    category = relationship(
        "MenuCategory",
        back_populates="menu_items"
    )
    store_availability = relationship(
    "StoreAvailability",
    back_populates="menu_item")