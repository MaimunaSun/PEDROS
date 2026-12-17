import uuid

def test_customer_can_view_stores(client, test_data):

    response = client.get("/api/stores/")

    assert response.status_code == 200

    stores = response.json()

    store_names = [store["store_name"] for store in stores]

    assert "Umhlanga" in store_names
    assert "Pinetown" in store_names

def test_customer_can_view_selected_store_menu(client, test_data):

    store_id = test_data["umhlanga_id"]

    response = client.get(f"/api/menu/{store_id}")

    assert response.status_code == 200

    data = response.json()

    assert data["store_name"] == "Umhlanga"

    menu_items = data["menu"]

    assert len(menu_items) == 2

    item_names = [item["item_name"] for item in menu_items]

    assert "Quarter Chicken Meal" in item_names
    assert "Half Chicken Meal" in item_names

def test_customer_can_place_order(client, test_data):

    store_id = test_data["umhlanga_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    order_data = {
        "store_id": store_id,
        "customer_name": "Test Customer",
        "customer_phone": "0712345678",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 2
            }
        ]
    }

    headers = {
        "Idempotency-Key": "550e8400-e29b-41d4-a716-446655440000"
    }

    response = client.post(
        "/api/orders/",
        json=order_data,
        headers=headers
    )

    assert response.status_code == 201

    result = response.json()

    assert result["store_name"] == "Umhlanga"
    assert result["customer_name"] == "Test Customer"
    assert float(result["total_amount"]) == 79.80
    assert result["order_status"] == "Placed"
    assert len(result["items"]) == 1

def test_customer_cannot_order_unavailable_item(client, test_data):

    store_id = test_data["umhlanga_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Mark the item as unavailable at Umhlanga
    availability_response = client.patch(
        f"/api/menu/{store_id}/{menu_item_id}/availability",
        json={"is_available": False}
    )

    assert availability_response.status_code == 200

    # Attempt to order the unavailable item
    order_data = {
        "store_id": store_id,
        "customer_name": "Test Customer",
        "customer_phone": "0712345678",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 1
            }
        ]
    }

    headers = {
        "Idempotency-Key": "660e8400-e29b-41d4-a716-446655440000"
    }

    response = client.post(
        "/api/orders/",
        json=order_data,
        headers=headers
    )

    assert response.status_code == 400


def test_store_availability_is_independent(client, test_data):

    umhlanga_id = test_data["umhlanga_id"]
    pinetown_id = test_data["pinetown_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Mark the item as unavailable at Umhlanga
    response = client.patch(
        f"/api/menu/{umhlanga_id}/{menu_item_id}/availability",
        json={"is_available": False}
    )

    assert response.status_code == 200

    # Check Umhlanga's menu
    umhlanga_menu = client.get(f"/api/menu/{umhlanga_id}").json()

    umhlanga_item = next(
        item for item in umhlanga_menu["menu"]
        if item["menu_item_id"] == menu_item_id
    )

    assert umhlanga_item["is_available"] is False

    # Check Pinetown's menu
    pinetown_menu = client.get(f"/api/menu/{pinetown_id}").json()

    pinetown_item = next(
        item for item in pinetown_menu["menu"]
        if item["menu_item_id"] == menu_item_id
    )

    assert pinetown_item["is_available"] is True


import uuid


def create_test_order(client, store_id, menu_item_id):

    order_data = {
        "store_id": store_id,
        "customer_name": "Test Customer",
        "customer_phone": "0712345678",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 1
            }
        ]
    }

    headers = {
        "Idempotency-Key": str(uuid.uuid4())
    }

    response = client.post(
        "/api/orders/",
        json=order_data,
        headers=headers
    )

    assert response.status_code == 201

    return response.json()


def test_customer_can_track_order(client, test_data):

    store_id = test_data["umhlanga_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    order = create_test_order(client, store_id, menu_item_id)

    order_number = order["order_number"]

    response = client.get(
        f"/api/orders/store/{store_id}/track/{order_number}"
    )

    assert response.status_code == 200

    result = response.json()

    assert result["order_number"] == order_number
    assert result["store_name"] == "Umhlanga"
    assert result["customer_name"] == "Test Customer"
    assert result["order_status"] == "Placed"
    assert float(result["total_amount"]) == 39.90
    assert result["items"][0]["item_name"] == "Quarter Chicken Meal"


def test_customer_can_track_updated_order_status(client, test_data):

    store_id = test_data["umhlanga_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    order = create_test_order(client, store_id, menu_item_id)

    order_id = order["order_id"]
    order_number = order["order_number"]

    # Kitchen staff update the order to Preparing
    update_response = client.patch(
        f"/api/orders/store/{store_id}/{order_id}/status",
        json={"order_status": "Preparing"}
    )

    assert update_response.status_code == 200

    # Customer checks the order again
    tracking_response = client.get(
        f"/api/orders/store/{store_id}/track/{order_number}"
    )

    assert tracking_response.status_code == 200
    assert tracking_response.json()["order_status"] == "Preparing"


def test_customer_cannot_track_order_from_wrong_store(client, test_data):

    store_id = test_data["umhlanga_id"]
    wrong_store_id = test_data["pinetown_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    order = create_test_order(client, store_id, menu_item_id)

    order_number = order["order_number"]

    response = client.get(
        f"/api/orders/store/{wrong_store_id}/track/{order_number}"
    )

    assert response.status_code == 404


def test_customer_cannot_track_nonexistent_order(client, test_data):

    store_id = test_data["umhlanga_id"]

    response = client.get(
        f"/api/orders/store/{store_id}/track/PED-INVALID1"
    )

    assert response.status_code == 404