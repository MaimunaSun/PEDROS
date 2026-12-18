import pytest


def test_manager_can_update_menu_availability(client, test_data):

    store_id = test_data["umhlanga_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Manager marks the item as unavailable
    response = client.patch(
        f"/api/menu/{store_id}/{menu_item_id}/availability",
        json={"is_available": False}
    )

    assert response.status_code == 200

    result = response.json()

    assert result["store_name"] == "Umhlanga"
    assert result["menu_item_id"] == menu_item_id
    assert result["is_available"] is False

    # Verify that the change appears on the store's menu
    menu_response = client.get(f"/api/menu/{store_id}")

    assert menu_response.status_code == 200

    menu_items = menu_response.json()["menu"]

    updated_item = next(
        item for item in menu_items
        if item["menu_item_id"] == menu_item_id
    )

    assert updated_item["is_available"] is False


def test_manager_can_view_daily_summary(client, test_data):

    store_id = test_data["umhlanga_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Create the first order
    order_data_1 = {
        "store_id": store_id,
        "customer_name": "Customer One",
        "customer_phone": "0712345678",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 2
            }
        ]
    }

    # Create the second order
    order_data_2 = {
        "store_id": store_id,
        "customer_name": "Customer Two",
        "customer_phone": "0723456789",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 1
            }
        ]
    }

    # Submit both orders
    response_1 = client.post(
        "/api/orders/",
        json=order_data_1,
        headers={"Idempotency-Key": "cc0e8400-e29b-41d4-a716-446655440000"}
    )

    response_2 = client.post(
        "/api/orders/",
        json=order_data_2,
        headers={"Idempotency-Key": "dd0e8400-e29b-41d4-a716-446655440000"}
    )

    assert response_1.status_code == 201
    assert response_2.status_code == 201

    # Retrieve the daily summary
    response = client.get(
        f"/api/orders/store/{store_id}/daily-summary"
    )

    assert response.status_code == 200

    summary = response.json()

    assert summary["store_name"] == "Umhlanga"
    assert summary["total_orders"] == 2
    assert float(summary["total_sales"]) == 119.70


def test_manager_daily_summary_is_store_specific(client, test_data):

    umhlanga_id = test_data["umhlanga_id"]
    pinetown_id = test_data["pinetown_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Create an order for Umhlanga
    umhlanga_order = {
        "store_id": umhlanga_id,
        "customer_name": "Umhlanga Customer",
        "customer_phone": "0712345678",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 2
            }
        ]
    }

    # Create an order for Pinetown
    pinetown_order = {
        "store_id": pinetown_id,
        "customer_name": "Pinetown Customer",
        "customer_phone": "0723456789",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 1
            }
        ]
    }

    # Submit both orders
    response_1 = client.post(
        "/api/orders/",
        json=umhlanga_order,
        headers={"Idempotency-Key": "ee0e8400-e29b-41d4-a716-446655440000"}
    )

    response_2 = client.post(
        "/api/orders/",
        json=pinetown_order,
        headers={"Idempotency-Key": "ff0e8400-e29b-41d4-a716-446655440000"}
    )

    assert response_1.status_code == 201
    assert response_2.status_code == 201

    # Retrieve each store's daily summary
    umhlanga_summary = client.get(
        f"/api/orders/store/{umhlanga_id}/daily-summary"
    ).json()

    pinetown_summary = client.get(
        f"/api/orders/store/{pinetown_id}/daily-summary"
    ).json()

    # Verify that each summary contains only its own sales
    assert umhlanga_summary["total_orders"] == 1
    assert float(umhlanga_summary["total_sales"]) == 79.80

    assert pinetown_summary["total_orders"] == 1
    assert float(pinetown_summary["total_sales"]) == 39.90


# --------------------------------------------------
# CATEGORY MANAGEMENT TESTS
# --------------------------------------------------

def test_manager_can_create_category(client, test_data):

    response = client.post(
        "/api/menu/categories",
        json={"category_name": "Single Meals"}
    )

    assert response.status_code == 200

    result = response.json()

    assert result["message"] == "Category created successfully"
    assert result["category_name"] == "Single Meals"
    assert result["category_id"] is not None

    # Verify that the category appears in the category list
    categories_response = client.get("/api/menu/categories")

    assert categories_response.status_code == 200

    category_names = [
        category["category_name"]
        for category in categories_response.json()
    ]

    assert "Single Meals" in category_names


def test_manager_can_rename_category(client, test_data):

    category_id = 1

    response = client.put(
        f"/api/menu/categories/{category_id}",
        json={"category_name": "Grilled Chicken"}
    )

    assert response.status_code == 200

    result = response.json()

    assert result["message"] == "Category updated successfully"
    assert result["category_name"] == "Grilled Chicken"

    # Verify the updated category name
    categories = client.get("/api/menu/categories").json()

    updated_category = next(
        category for category in categories
        if category["category_id"] == category_id
    )

    assert updated_category["category_name"] == "Grilled Chicken"


def test_manager_can_delete_empty_category(client, test_data):

    # Create a category without menu items
    create_response = client.post(
        "/api/menu/categories",
        json={"category_name": "Temporary Category"}
    )

    assert create_response.status_code == 200

    category_id = create_response.json()["category_id"]

    # Delete the empty category
    response = client.delete(
        f"/api/menu/categories/{category_id}"
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Category deleted successfully"

    # Verify that the category no longer exists
    categories = client.get("/api/menu/categories").json()

    assert all(
        category["category_id"] != category_id
        for category in categories
    )


def test_manager_cannot_delete_category_with_menu_items(client, test_data):

    category_id = 1

    response = client.delete(
        f"/api/menu/categories/{category_id}"
    )

    assert response.status_code == 409

    assert "contains menu items" in response.json()["detail"]


# --------------------------------------------------
# MENU ITEM MANAGEMENT TESTS
# --------------------------------------------------

def test_manager_can_create_menu_item(client, test_data):

    category_id = 1

    item_data = {
        "category_id": category_id,
        "item_name": "Chicken Burger",
        "description": "Grilled chicken burger",
        "price": "59.90",
        "image_url": "https://example.com/burger.jpg"
    }

    response = client.post(
        "/api/menu/items",
        json=item_data
    )

    assert response.status_code == 200

    result = response.json()

    assert result["message"] == "Menu item created successfully"
    assert result["item_name"] == "Chicken Burger"
    assert result["category_id"] == category_id

    assert set(result["availability_created_for"]) == {
        "Umhlanga",
        "Pinetown"
    }

    # Verify that the new item appears in both stores
    umhlanga_menu = client.get(
        f"/api/menu/{test_data['umhlanga_id']}"
    ).json()["menu"]

    pinetown_menu = client.get(
        f"/api/menu/{test_data['pinetown_id']}"
    ).json()["menu"]

    assert any(
        item["item_name"] == "Chicken Burger"
        for item in umhlanga_menu
    )

    assert any(
        item["item_name"] == "Chicken Burger"
        for item in pinetown_menu
    )


def test_manager_can_update_menu_item(client, test_data):

    menu_item_id = test_data["quarter_chicken_id"]

    update_data = {
        "item_name": "Updated Quarter Chicken",
        "description": "Updated chicken meal description",
        "price": "49.90",
        "image_url": "https://example.com/updated.jpg"
    }

    response = client.put(
        f"/api/menu/items/{menu_item_id}",
        json=update_data
    )

    assert response.status_code == 200

    result = response.json()

    assert result["message"] == "Menu item updated successfully"
    assert result["item_name"] == "Updated Quarter Chicken"
    assert result["description"] == "Updated chicken meal description"
    assert float(result["price"]) == 49.90

    # Verify that the shared changes appear in both stores
    for store_id in [
        test_data["umhlanga_id"],
        test_data["pinetown_id"]
    ]:

        menu_items = client.get(
            f"/api/menu/{store_id}"
        ).json()["menu"]

        updated_item = next(
            item for item in menu_items
            if item["menu_item_id"] == menu_item_id
        )

        assert updated_item["item_name"] == "Updated Quarter Chicken"
        assert float(updated_item["price"]) == 49.90


def test_manager_can_partially_update_menu_item(client, test_data):

    menu_item_id = test_data["quarter_chicken_id"]

    response = client.patch(
        f"/api/menu/items/{menu_item_id}",
        json={"price": "45.90"}
    )

    assert response.status_code == 200

    result = response.json()

    assert float(result["price"]) == 45.90
    assert result["item_name"] == "Quarter Chicken Meal"
    assert result["description"] == "Quarter chicken served with a side."


def test_manager_can_delete_menu_item(client, test_data):

    menu_item_id = test_data["quarter_chicken_id"]

    response = client.delete(
        f"/api/menu/items/{menu_item_id}"
    )

    assert response.status_code == 200

    result = response.json()

    assert result["message"] == "Menu item deleted successfully"
    assert result["menu_item_id"] == menu_item_id
    assert result["is_active"] is False

    # Verify that the deleted item no longer appears in either store
    for store_id in [
        test_data["umhlanga_id"],
        test_data["pinetown_id"]
    ]:

        menu_items = client.get(
            f"/api/menu/{store_id}"
        ).json()["menu"]

        assert all(
            item["menu_item_id"] != menu_item_id
            for item in menu_items
        )


# --------------------------------------------------
# STORE-SPECIFIC AVAILABILITY TEST
# --------------------------------------------------

def test_menu_availability_is_store_specific(client, test_data):

    umhlanga_id = test_data["umhlanga_id"]
    pinetown_id = test_data["pinetown_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Mark the item unavailable in Umhlanga
    response = client.patch(
        f"/api/menu/{umhlanga_id}/{menu_item_id}/availability",
        json={"is_available": False}
    )

    assert response.status_code == 200

    # Retrieve the item from both store menus
    umhlanga_menu = client.get(
        f"/api/menu/{umhlanga_id}"
    ).json()["menu"]

    pinetown_menu = client.get(
        f"/api/menu/{pinetown_id}"
    ).json()["menu"]

    umhlanga_item = next(
        item for item in umhlanga_menu
        if item["menu_item_id"] == menu_item_id
    )

    pinetown_item = next(
        item for item in pinetown_menu
        if item["menu_item_id"] == menu_item_id
    )

    # Verify that only Umhlanga's availability changed
    assert umhlanga_item["is_available"] is False
    assert pinetown_item["is_available"] is True