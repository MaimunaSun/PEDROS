from pydantic import BaseModel, Field
from typing import List


# Individual menu item selected by the customer
class OrderItemCreate(BaseModel):

    menu_item_id: int = Field(gt=0)

    quantity: int = Field(gt=0, le=20)


# Customer order request
class OrderCreate(BaseModel):

    store_id: int = Field(gt=0)

    customer_name: str = Field(
        min_length=1,
        max_length=100
    )

    customer_phone: str = Field(
        min_length=10,
        max_length=20
    )

    items: List[OrderItemCreate] = Field(
        min_length=1
    )

   # Individual item returned when retrieving an order
class OrderItemResponse(BaseModel):

    item_name: str

    quantity: int


# Order information returned to kitchen staff
class OrderResponse(BaseModel):

    order_id: int

    order_number: str

    order_status: str

    items: List[OrderItemResponse]

    # Request to update an order's status
class OrderStatusUpdate(BaseModel):

    order_status: str