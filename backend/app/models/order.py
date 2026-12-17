from sqlalchemy import (
    Column,
    Integer,
    String,
    Numeric,
    DateTime,
    ForeignKey,
    Enum
)
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum

from app.database import Base


class OrderStatus(str, enum.Enum):
    PLACED = "Placed"
    PREPARING = "Preparing"
    READY = "Ready for Collection"
    COLLECTED = "Collected"


class Order(Base):
    __tablename__ = "orders"

    order_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    order_number = Column(
        String(30),
        unique=True,
        nullable=False,
        index=True
    )

    idempotency_key = Column(
    String(36),
    unique=True,
    nullable=True,
    index=True
)

    store_id = Column(
        Integer,
        ForeignKey("stores.store_id"),
        nullable=False
    )

    customer_name = Column(String(100), nullable=False)

    customer_phone = Column(String(20), nullable=False)

    total_amount = Column(Numeric(10, 2), nullable=False)

    order_status = Column(
        Enum(OrderStatus),
        default=OrderStatus.PLACED,
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Relationships
    store = relationship("Store", back_populates="orders")

    order_items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete-orphan"
    )

class OrderItem(Base):
    __tablename__ = "order_items"

    order_item_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    order_id = Column(
        Integer,
        ForeignKey("orders.order_id"),
        nullable=False
    )

    menu_item_id = Column(
        Integer,
        ForeignKey("menu_items.menu_item_id"),
        nullable=False
    )

    quantity = Column(Integer, nullable=False)

    unit_price = Column(Numeric(10, 2), nullable=False)

    subtotal = Column(Numeric(10, 2), nullable=False)

    # Relationships
    order = relationship(
        "Order",
        back_populates="order_items"
    )

    menu_item = relationship("MenuItem")