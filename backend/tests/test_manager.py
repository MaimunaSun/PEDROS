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