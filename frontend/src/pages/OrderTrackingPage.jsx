import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { trackOrder } from '../services/orderService'

function OrderTrackingPage() {
  const { storeId } = useParams()
  const navigate = useNavigate()

  const [orderNumber, setOrderNumber] = useState('')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isTracking, setIsTracking] = useState(false)

  const handleTrackOrder = async (event) => {
    event.preventDefault()

    if (!orderNumber.trim()) {
      setError('Please enter your order number.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setOrder(null)
      setIsTracking(false)

      const orderData = await trackOrder(storeId, orderNumber.trim())

      setOrder(orderData)
      setIsTracking(true)

    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Automatically refresh order details every 10 seconds
useEffect(() => {
  if (!isTracking) return

  const refreshOrder = async () => {
    try {
      const updatedOrder = await trackOrder(storeId, orderNumber.trim())

      setOrder(updatedOrder)
      setError('')
    } catch (error) {
      setError(error.message)
    }
  }

  const interval = setInterval(refreshOrder, 10000)

  return () => clearInterval(interval)
}, [isTracking, storeId, orderNumber])

  return (
    <div className="order-tracking-page">

      <h1>Track Your Order</h1>

      <p>Enter your order number to check its current status.</p>

      <form onSubmit={handleTrackOrder}>
        <input
          type="text"
          placeholder="Enter your order number (e.g. PED-12E70E31)"
          value={orderNumber}
          onChange={(event) => setOrderNumber(event.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Track Order'}
        </button>
      </form>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {order && (
        <div className="order-details">

          <h2>Order Details</h2>

          <p><strong>Order Number:</strong> {order.order_number}</p>

          <p><strong>Customer:</strong> {order.customer_name}</p>

          <p><strong>Store:</strong> {order.store_name}</p>

          <p><strong>Status:</strong> {order.order_status}</p>

          <h3>Items Ordered</h3>

          {order.items.map((item, index) => (
            <div key={index}>
              <p>
                {item.item_name} × {item.quantity}
                {' - '}
                R{Number(item.subtotal).toFixed(2)}
              </p>
            </div>
          ))}

          <h3>Total: R{Number(order.total_amount).toFixed(2)}</h3>

        </div>
      )}

      <button
        type="button"
        onClick={() => navigate(`/customer/${storeId}`)}
      >
        Back
      </button>

    </div>
  )
}

export default OrderTrackingPage