import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base

from app.routers import stores, menu, orders
from decimal import Decimal

from app.models import (
    Store,
    MenuCategory,
    MenuItem,
    StoreAvailability
)


# Create an in-memory SQLite test database
TEST_DATABASE_URL = "sqlite://"

test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine
)


# Create all database tables for testing
Base.metadata.create_all(bind=test_engine)


# Provide database sessions to the application
def override_get_db():

    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()


# Override database dependencies
app.dependency_overrides[stores.get_db] = override_get_db
app.dependency_overrides[menu.get_db] = override_get_db
app.dependency_overrides[orders.get_db] = override_get_db


# Create a reusable API test client
@pytest.fixture
def client():

    with TestClient(app) as test_client:
        yield test_client

@pytest.fixture
def test_data():
    # Reset the test database before each test
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    db = TestingSessionLocal()

    try:
        # 1. Create the two stores
        umhlanga = Store(
            store_name="Umhlanga",
            location="Umhlanga, Durban",
            is_active=True
        )

        pinetown = Store(
            store_name="Pinetown",
            location="Pinetown, Durban",
            is_active=True
        )

        db.add_all([umhlanga, pinetown])
        db.flush()

        # 2. Create a menu category
        chicken_category = MenuCategory(
            category_name="Chicken Meals"
        )

        db.add(chicken_category)
        db.flush()

        # 3. Create menu items
        quarter_chicken = MenuItem(
            category_id=chicken_category.category_id,
            item_name="Quarter Chicken Meal",
            description="Quarter chicken served with a side.",
            price=Decimal("39.90"),
            is_active=True
        )

        half_chicken = MenuItem(
            category_id=chicken_category.category_id,
            item_name="Half Chicken Meal",
            description="Half chicken served with a side.",
            price=Decimal("69.90"),
            is_active=True
        )

        db.add_all([quarter_chicken, half_chicken])
        db.flush()

        # 4. Create availability records for both stores
        availability_records = [
            StoreAvailability(
                store_id=umhlanga.store_id,
                menu_item_id=quarter_chicken.menu_item_id,
                is_available=True
            ),
            StoreAvailability(
                store_id=umhlanga.store_id,
                menu_item_id=half_chicken.menu_item_id,
                is_available=True
            ),
            StoreAvailability(
                store_id=pinetown.store_id,
                menu_item_id=quarter_chicken.menu_item_id,
                is_available=True
            ),
            StoreAvailability(
                store_id=pinetown.store_id,
                menu_item_id=half_chicken.menu_item_id,
                is_available=True
            )
        ]

        db.add_all(availability_records)
        db.commit()

        # 5. Return IDs for use in automated tests
        return {
            "umhlanga_id": umhlanga.store_id,
            "pinetown_id": pinetown.store_id,
            "quarter_chicken_id": quarter_chicken.menu_item_id,
            "half_chicken_id": half_chicken.menu_item_id
        }

    finally:
        db.close()