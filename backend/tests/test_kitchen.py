def test_kitchen_can_view_active_orders(client, test_data):

    store_id = test_data["umhlanga_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Create an order for Umhlanga
    order_data = {
        "store_id": store_id,
        "customer_name": "Kitchen Test Customer",
        "customer_phone": "0712345678",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 2
            }
        ]
    }

    headers = {
        "Idempotency-Key": "770e8400-e29b-41d4-a716-446655440000"
    }

    order_response = client.post(
        "/api/orders/",
        json=order_data,
        headers=headers
    )

    assert order_response.status_code == 201

    # Retrieve active orders for Umhlanga
    response = client.get(f"/api/orders/store/{store_id}")

    assert response.status_code == 200

    orders = response.json()

    assert len(orders) == 1
    assert orders[0]["order_status"] == "Placed"
    assert len(orders[0]["items"]) == 1
    assert orders[0]["items"][0]["quantity"] == 2

def test_kitchen_only_sees_orders_for_selected_store(client, test_data):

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
                "quantity": 1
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
                "quantity": 2
            }
        ]
    }

    # Submit both orders
    umhlanga_response = client.post(
        "/api/orders/",
        json=umhlanga_order,
        headers={"Idempotency-Key": "880e8400-e29b-41d4-a716-446655440000"}
    )

    pinetown_response = client.post(
        "/api/orders/",
        json=pinetown_order,
        headers={"Idempotency-Key": "990e8400-e29b-41d4-a716-446655440000"}
    )

    assert umhlanga_response.status_code == 201
    assert pinetown_response.status_code == 201

    # Retrieve Umhlanga kitchen orders
    umhlanga_orders = client.get(
        f"/api/orders/store/{umhlanga_id}"
    ).json()

    # Retrieve Pinetown kitchen orders
    pinetown_orders = client.get(
        f"/api/orders/store/{pinetown_id}"
    ).json()

    # Each store should only see its own order
    assert len(umhlanga_orders) == 1
    assert len(pinetown_orders) == 1

    assert (
        umhlanga_orders[0]["order_number"]
        == umhlanga_response.json()["order_number"]
    )

    assert (
        pinetown_orders[0]["order_number"]
        == pinetown_response.json()["order_number"]
    )
def test_kitchen_can_update_order_status(client, test_data):

    store_id = test_data["umhlanga_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Create a customer order
    order_data = {
        "store_id": store_id,
        "customer_name": "Status Test Customer",
        "customer_phone": "0712345678",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 1
            }
        ]
    }

    headers = {
        "Idempotency-Key": "aa0e8400-e29b-41d4-a716-446655440000"
    }

    order_response = client.post(
        "/api/orders/",
        json=order_data,
        headers=headers
    )

    assert order_response.status_code == 201

    order_id = order_response.json()["order_id"]

    # Define the permitted status transitions
    statuses = [
        "Preparing",
        "Ready for Collection",
        "Collected"
    ]

    for new_status in statuses:


        response = client.patch(
    f"/api/orders/store/{store_id}/{order_id}/status",
    json={"order_status": new_status}
)


        assert response.status_code == 200
        assert response.json()["order_status"] == new_status


def test_collected_orders_disappear_from_kitchen_dashboard(client, test_data):

    store_id = test_data["umhlanga_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Create an order
    order_data = {
        "store_id": store_id,
        "customer_name": "Collection Test Customer",
        "customer_phone": "0712345678",
        "items": [
            {
                "menu_item_id": menu_item_id,
                "quantity": 1
            }
        ]
    }

    headers = {
        "Idempotency-Key": "bb0e8400-e29b-41d4-a716-446655440000"
    }

    order_response = client.post(
        "/api/orders/",
        json=order_data,
        headers=headers
    )

    assert order_response.status_code == 201

    order_id = order_response.json()["order_id"]

    # Move the order to Collected
    statuses = [
        "Preparing",
        "Ready for Collection",
        "Collected"
    ]

    for new_status in statuses:

        response = client.patch(
            f"/api/orders/store/{store_id}/{order_id}/status",
            json={"order_status": new_status}
        )

        assert response.status_code == 200

    # Retrieve active kitchen orders
    kitchen_response = client.get(
        f"/api/orders/store/{store_id}"
    )

    assert kitchen_response.status_code == 200

    active_orders = kitchen_response.json()

    # The collected order should no longer appear
    assert len(active_orders) == 0


def test_kitchen_cannot_update_another_stores_order(client, test_data):

    umhlanga_id = test_data["umhlanga_id"]
    pinetown_id = test_data["pinetown_id"]
    menu_item_id = test_data["quarter_chicken_id"]

    # Create an order for Pinetown
    order_data = {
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

    order_response = client.post(
        "/api/orders/",
        json=order_data,
        headers={
            "Idempotency-Key": "ee0e8400-e29b-41d4-a716-446655440000"
        }
    )

    assert order_response.status_code == 201

    order_id = order_response.json()["order_id"]

    # Umhlanga attempts to update Pinetown's order
    response = client.patch(
        f"/api/orders/store/{umhlanga_id}/{order_id}/status",
        json={"order_status": "Preparing"}
    )

    assert response.status_code == 404

    # Verify that Pinetown's order remains unchanged
    pinetown_orders = client.get(
        f"/api/orders/store/{pinetown_id}"
    ).json()

    assert len(pinetown_orders) == 1
    assert pinetown_orders[0]["order_status"] == "Placed"