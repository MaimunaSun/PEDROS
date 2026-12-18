//const API_BASE_URL = 'http://127.0.0.1:8000/api'
//const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api`
const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api`
export const createOrder = async (orderData, idempotencyKey) => {
  try {
    const response = await fetch(`${API_BASE_URL}/orders/`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey
      },

      body: JSON.stringify(orderData)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to place order.')
    }

    return data

  } catch (error) {
    console.error('Order service error:', error)
    throw error
  }
}

// Retrieve active orders for a specific store
export const getKitchenOrders = async (storeId) => {
  try {
    const response = await fetch(
        `${API_BASE_URL}/orders/store/${storeId}`,
        {
            cache: 'no-store'
        }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to retrieve kitchen orders.')
    }

    return data

  } catch (error) {
    console.error('Kitchen orders error:', error)
    throw error
  }
}

// Update the status of an order
export const updateOrderStatus = async (storeId, orderId, newStatus) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/orders/store/${storeId}/${orderId}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          order_status: newStatus
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to update order status.')
    }

    return data

  } catch (error) {
    console.error('Order status update error:', error)
    throw error
  }
}

// Track a customer's order using the selected store and order number
export const trackOrder = async (storeId, orderNumber) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/orders/store/${storeId}/track/${encodeURIComponent(orderNumber)}`,
      {
        cache: 'no-store'
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to retrieve order details.')
    }

    return data

  } catch (error) {
    console.error('Order tracking error:', error)
    throw error
  }
}