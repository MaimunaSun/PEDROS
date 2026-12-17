from sqlalchemy import Column, Integer, String, Boolean
from app.database import Base
from sqlalchemy import UniqueConstraint, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone


class Store(Base):
    __tablename__ = "stores"

    # Primary key
    store_id = Column(Integer, primary_key=True, index=True)

    # Store information
    store_name = Column(String(100), nullable=False)
    location = Column(String(255), nullable=False)

    # Store operational status
    is_active = Column(Boolean, default=True, nullable=False)

    availability = relationship(
    "StoreAvailability",
    back_populates="store"
)
    orders = relationship("Order", back_populates="store")

class StoreAvailability(Base):
    __tablename__ = "store_availability"

    availability_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    store_id = Column(
        Integer,
        ForeignKey("stores.store_id"),
        nullable=False
    )

    menu_item_id = Column(
        Integer,
        ForeignKey("menu_items.menu_item_id"),
        nullable=False
    )

    is_available = Column(
        Boolean,
        default=True,
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Relationships
    store = relationship("Store", back_populates="availability")
    menu_item = relationship(
        "MenuItem",
        back_populates="store_availability"
    )

    # Prevent duplicate availability records
    __table_args__ = (
        UniqueConstraint(
            "store_id",
            "menu_item_id",
            name="uq_store_menu_item"
        ),
    )