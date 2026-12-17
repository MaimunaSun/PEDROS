from decimal import Decimal

from app.database import SessionLocal
from app.models import Store, MenuCategory, MenuItem, StoreAvailability


def seed_database():
    db = SessionLocal()

    try:
        # -------------------------------------------------
        # 1. Create the two stores
        # -------------------------------------------------

        stores_data = [
            {
                "store_name": "Umhlanga",
                "location": "Umhlanga, Durban"
            },
            {
                "store_name": "Pinetown",
                "location": "Pinetown, Durban"
            }
        ]

        for store_data in stores_data:
            existing_store = db.query(Store).filter_by(
                store_name=store_data["store_name"]
            ).first()

            if not existing_store:
                db.add(Store(**store_data))

        db.commit()

        print("Stores added successfully.")

        # -------------------------------------------------
        # 2. Create menu categories and menu items
        # -------------------------------------------------

        menu_data = {
            "Chicken Meals": [
                {
                    "item_name": "Quarter Chicken Meal",
                    "description": "Quarter chicken served with a side.",
                    "price": Decimal("39.90")
                },
                {
                    "item_name": "Half Chicken Meal",
                    "description": "Half chicken served with a side.",
                    "price": Decimal("69.90")
                },
                {
                    "item_name": "Quarter Chicken and Chips",
                    "description": "Quarter chicken served with chips.",
                    "price": Decimal("39.90")
                }
            ],

            "Burger Meals": [
                {
                    "item_name": "Burger and Chips",
                    "description": "Burger served with chips.",
                    "price": Decimal("39.90")
                },
                {
                    "item_name": "Double Up",
                    "description": "Two chicken burgers.",
                    "price": Decimal("59.90")
                },
                {
                    "item_name": "Double Up and Chips",
                    "description": "Two chicken burgers served with chips.",
                    "price": Decimal("69.90")
                }
            ],

            "Wraps": [
                {
                    "item_name": "Slaw Wrap",
                    "description": "Chicken strips and coleslaw.",
                    "price": Decimal("34.90")
                },
                {
                    "item_name": "Chicken Wrap",
                    "description": "Chicken strips and salad.",
                    "price": Decimal("39.90")
                },
                {
                    "item_name": "Cheesy Jalapeno Wrap",
                    "description": "Chicken strips, cheese, jalapenos and salad.",
                    "price": Decimal("44.90")
                }
            ]
        }

        for category_name, items in menu_data.items():

            category = db.query(MenuCategory).filter_by(
                category_name=category_name
            ).first()

            if not category:
                category = MenuCategory(category_name=category_name)
                db.add(category)
                db.flush()

            for item_data in items:

                existing_item = db.query(MenuItem).filter_by(
                    item_name=item_data["item_name"]
                ).first()

                if not existing_item:
                    menu_item = MenuItem(
                        category_id=category.category_id,
                        item_name=item_data["item_name"],
                        description=item_data["description"],
                        price=item_data["price"]
                    )

                    db.add(menu_item)

        db.commit()

        print("Menu categories and items added successfully.")

        # -------------------------------------------------
        # 3. Create availability records for both stores
        # -------------------------------------------------

        stores = db.query(Store).all()
        menu_items = db.query(MenuItem).all()

        for store in stores:
            for item in menu_items:

                existing_availability = db.query(
                    StoreAvailability
                ).filter_by(
                    store_id=store.store_id,
                    menu_item_id=item.menu_item_id
                ).first()

                if not existing_availability:
                    availability = StoreAvailability(
                        store_id=store.store_id,
                        menu_item_id=item.menu_item_id,
                        is_available=True
                    )

                    db.add(availability)

        db.commit()

        print("Store availability records added successfully.")

        print("\nDatabase seeding completed!")

    except Exception as error:
        db.rollback()
        print(f"Error seeding database: {error}")
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()