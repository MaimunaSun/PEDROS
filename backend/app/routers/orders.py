import secrets
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Header, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import SessionLocal
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from app.models import (
    Store,
    MenuItem,
    StoreAvailability,
    Order,
    OrderItem
)
from app.models.order import Order, OrderStatus
from app.models.store import Store

from app.schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate

router = APIRouter(
    prefix="/api/orders",
    tags=["Orders"]
)


# Database session dependency
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# Generate a unique customer-facing order number
def generate_order_number():
    return f"PED-{secrets.token_hex(4).upper()}"


# Format the order confirmation response
def format_order_response(order, message):
    return {
        "message": message,
        "order_id": order.order_id,
        "order_number": order.order_number,
        "store_name": order.store.store_name,
        "customer_name": order.customer_name,
        "total_amount": order.total_amount,
        "order_status": order.order_status.value,
        "items": [
            {
                "menu_item_id": item.menu_item_id,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "subtotal": item.subtotal
            }
            for item in order.order_items
        ]
    }


# Place a customer order
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_order(
    order_data: OrderCreate,
    idempotency_key: str = Header(
        ...,
        alias="Idempotency-Key",
        min_length=36,
        max_length=36
    ),
    db: Session = Depends(get_db)
):

    # 1. Check whether this checkout request was already processed
    existing_order = db.query(Order).filter(
        Order.idempotency_key == idempotency_key
    ).first()

    if existing_order:
        return format_order_response(
            existing_order,
            "This order was already processed. Returning the existing order."
        )

    # 2. Check whether the selected store exists and is active
    store = db.query(Store).filter(
        Store.store_id == order_data.store_id,
        Store.is_active.is_(True)
    ).first()

    if not store:
        raise HTTPException(
            status_code=404,
            detail="Store not found or inactive."
        )

    # 3. Check for duplicate menu item IDs
    item_ids = [
        item.menu_item_id for item in order_data.items
    ]

    if len(item_ids) != len(set(item_ids)):
        raise HTTPException(
            status_code=400,
            detail="Duplicate menu items are not allowed. Combine their quantities."
        )

    try:
        # 4. Retrieve and validate menu items
        menu_items = db.query(MenuItem).filter(
            MenuItem.menu_item_id.in_(item_ids),
            MenuItem.is_active.is_(True)
        ).all()

        menu_item_lookup = {
            item.menu_item_id: item
            for item in menu_items
        }

        if len(menu_item_lookup) != len(item_ids):
            raise HTTPException(
                status_code=400,
                detail="One or more menu items do not exist or are inactive."
            )

        # 5. Check availability at the selected store
        availability_records = db.query(
            StoreAvailability
        ).filter(
            StoreAvailability.store_id == order_data.store_id,
            StoreAvailability.menu_item_id.in_(item_ids)
        ).all()

        availability_lookup = {
            record.menu_item_id: record.is_available
            for record in availability_records
        }

        for item_id in item_ids:
            if not availability_lookup.get(item_id, False):
                raise HTTPException(
                    status_code=400,
                    detail=f"Menu item {item_id} is unavailable at {store.store_name}."
                )

        # 6. Calculate prices using database prices
        total_amount = Decimal("0.00")
        order_items = []

        for requested_item in order_data.items:

            menu_item = menu_item_lookup[
                requested_item.menu_item_id
            ]

            unit_price = menu_item.price
            subtotal = unit_price * requested_item.quantity
            total_amount += subtotal

            order_items.append(
                OrderItem(
                    menu_item_id=menu_item.menu_item_id,
                    quantity=requested_item.quantity,
                    unit_price=unit_price,
                    subtotal=subtotal
                )
            )

        # 7. Create the order
        new_order = Order(
            order_number=generate_order_number(),
            idempotency_key=idempotency_key,
            store_id=order_data.store_id,
            customer_name=order_data.customer_name.strip(),
            customer_phone=order_data.customer_phone.strip(),
            total_amount=total_amount,
            order_status=OrderStatus.PLACED,
            order_items=order_items
        )

        # 8. Save order and order items together
        db.add(new_order)
        db.commit()
        db.refresh(new_order)

        # 9. Return order confirmation
        return format_order_response(
            new_order,
            "Order placed successfully!"
        )

    except HTTPException:
        db.rollback()
        raise

    except IntegrityError:
        db.rollback()

        # Check whether another identical request was processed
        existing_order = db.query(Order).filter(
            Order.idempotency_key == idempotency_key
        ).first()

        if existing_order:
            return format_order_response(
                existing_order,
                "This order was already processed. Returning the existing order."
            )

        raise HTTPException(
            status_code=409,
            detail="Database conflict. Please retry your order."
        )

    except Exception:
        db.rollback()
        raise


# Retrieve active orders for a specific store
@router.get("/store/{store_id}", response_model=list[OrderResponse])
def get_store_orders(
    store_id: int,
    db: Session = Depends(get_db)
):

    # Check whether the store exists
    store = db.query(Store).filter(
        Store.store_id == store_id
    ).first()

    if not store:
        raise HTTPException(
            status_code=404,
            detail="Store not found"
        )

    # Retrieve orders that have not yet been collected
    orders = db.query(Order).filter(
        Order.store_id == store_id,
        Order.order_status != OrderStatus.COLLECTED
    ).order_by(Order.created_at.asc()).all()

    # Format orders for the kitchen staff
    kitchen_orders = []

    for order in orders:

        order_items = []

        for item in order.order_items:

            order_items.append({
                "item_name": item.menu_item.item_name,
                "quantity": item.quantity
            })

        kitchen_orders.append({
            "order_id": order.order_id,
            "order_number": order.order_number,
            "order_status": order.order_status.value,
            "items": order_items
        })

    return kitchen_orders

# Update an order's status for a specific store
@router.patch("/store/{store_id}/{order_id}/status")
def update_order_status(
    store_id: int,
    order_id: int,
    status_update: OrderStatusUpdate,
    db: Session = Depends(get_db)
):

    # Find the order belonging to the selected store
    order = db.query(Order).filter(
        Order.order_id == order_id,
        Order.store_id == store_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found for the selected store"
        )

    # Define permitted status transitions
    allowed_transitions = {
        OrderStatus.PLACED: OrderStatus.PREPARING,
        OrderStatus.PREPARING: OrderStatus.READY,
        OrderStatus.READY: OrderStatus.COLLECTED
    }

    # Get the requested status
    try:
        new_status = OrderStatus(status_update.order_status)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid order status"
        )

    # Validate the status transition
    if allowed_transitions.get(order.order_status) != new_status:
        raise HTTPException(
            status_code=400,
            detail="Invalid order status transition"
        )

    # Update the order
    order.order_status = new_status

    db.commit()
    db.refresh(order)

    return {
        "message": "Order status updated successfully",
        "order_id": order.order_id,
        "order_number": order.order_number,
        "order_status": order.order_status.value
    }

# Retrieve the daily order summary for a specific store
@router.get("/store/{store_id}/daily-summary")
def get_daily_order_summary(
    store_id: int,
    db: Session = Depends(get_db)
):

    # 1. Check whether the store exists
    store = db.query(Store).filter(
        Store.store_id == store_id,
        Store.is_active.is_(True)
    ).first()

    if not store:
        raise HTTPException(
            status_code=404,
            detail="Store not found or inactive"
        )

    # 2. Determine the start and end of today in South African time
    south_africa_timezone = ZoneInfo("Africa/Johannesburg")

    today = datetime.now(south_africa_timezone).date()

    start_of_day = datetime.combine(
        today,
        datetime.min.time(),
        tzinfo=south_africa_timezone
    )

    end_of_day = start_of_day + timedelta(days=1)

    # Convert boundaries to UTC for database comparison
    start_of_day = start_of_day.astimezone(timezone.utc)
    end_of_day = end_of_day.astimezone(timezone.utc)

    # 3. Retrieve today's orders for the selected store
    orders = db.query(Order).filter(
        Order.store_id == store_id,
        Order.created_at >= start_of_day,
        Order.created_at < end_of_day
    ).all()

    # 4. Calculate order statistics
    total_orders = len(orders)

    placed_orders = sum(
        1 for order in orders
        if order.order_status == OrderStatus.PLACED
    )

    preparing_orders = sum(
        1 for order in orders
        if order.order_status == OrderStatus.PREPARING
    )

    ready_orders = sum(
        1 for order in orders
        if order.order_status == OrderStatus.READY
    )

    collected_orders = sum(
        1 for order in orders
        if order.order_status == OrderStatus.COLLECTED
    )

    # 5. Calculate total sales
    total_sales = sum(
        (order.total_amount for order in orders),
        Decimal("0.00")
    )

    # 6. Return the daily summary
    return {
        "store_id": store.store_id,
        "store_name": store.store_name,
        "date": today.isoformat(),
        "total_orders": total_orders,
        "order_status_summary": {
            "placed": placed_orders,
            "preparing": preparing_orders,
            "ready_for_collection": ready_orders,
            "collected": collected_orders
        },
        "total_sales": total_sales
    }


# Allow customers to track their orders
@router.get("/store/{store_id}/track/{order_number}")
def track_customer_order(
    store_id: int,
    order_number: str,
    db: Session = Depends(get_db)
):

    # Find the order using its order number and selected store
    order = db.query(Order).filter(
        Order.order_number == order_number,
        Order.store_id == store_id
    ).first()

    # Check whether the order exists for the selected store
    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found. Please check your order number and selected store."
        )

    # Return the latest order information
    return {
        "order_number": order.order_number,
        "store_id": order.store_id,
        "store_name": order.store.store_name,
        "customer_name": order.customer_name,
        "order_status": order.order_status.value,
        "total_amount": order.total_amount,
        "items": [
            {
                "item_name": item.menu_item.item_name,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "subtotal": item.subtotal
            }
            for item in order.order_items
        ]
    }