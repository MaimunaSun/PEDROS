import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getKitchenOrders, updateOrderStatus } from '../services/orderService'

function KitchenPage() {
  const { storeId } = useParams()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState(null)
  const [statusUpdateError, setStatusUpdateError] = useState('')

 useEffect(() => {
  const fetchOrders = async () => {
    try {
      const data = await getKitchenOrders(storeId)
      setOrders(data)
      setError('')

    } catch (error) {
      setError('Unable to load kitchen orders. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Retrieve orders immediately when the page loads
  fetchOrders()

  // Retrieve updated orders every 10 seconds
  const intervalId = setInterval(fetchOrders, 10000)

  // Stop refreshing when the component is removed
  return () => clearInterval(intervalId)

}, [storeId])


  const handleStatusUpdate = async (orderId, newStatus) => {
  try {
    setUpdatingOrderId(orderId)
    setStatusUpdateError('')

    await updateOrderStatus(storeId, orderId, newStatus)

    setOrders(currentOrders =>
        newStatus === 'Collected'
        ? currentOrders.filter(order => order.order_id !== orderId)
        : currentOrders.map(order =>
            order.order_id === orderId
            ? { ...order, order_status: newStatus }
            : order
        ))

  } catch (error) {
    setStatusUpdateError(error.message || 'Unable to update order status.')
  } finally {
    setUpdatingOrderId(null)
  }
}


  if (loading) {
    return <p>Loading kitchen orders...</p>
  }

  if (error) {
    return <p>{error}</p>
  }

  return (
    <div>
      <h1>Kitchen Dashboard</h1>

      <h2>Active Orders</h2>
      {statusUpdateError && (
        <p style={{ color: 'red' }}>{statusUpdateError}</p>
        )}

      {orders.length === 0 ? (
        <p>No active orders at the moment.</p>
      ) : (
        orders.map(order => (
          <section key={order.order_id}>
            <h3>Order: {order.order_number}</h3>

            <p>Status: {order.order_status}</p>
            {order.order_status === 'Placed' && (
                <button
                onClick={() => handleStatusUpdate(order.order_id, 'Preparing')}
                disabled={updatingOrderId === order.order_id}
                >
                    Start Preparing
                    </button>
                )}
                {order.order_status === 'Preparing' && (
                    <button
                    onClick={() => handleStatusUpdate(order.order_id, 'Ready for Collection')}
                    disabled={updatingOrderId === order.order_id}
                    >
                        Mark as Ready
                        </button>
                    )}
                    {order.order_status === 'Ready for Collection' && (
                        <button
                        onClick={() => handleStatusUpdate(order.order_id, 'Collected')}
                        disabled={updatingOrderId === order.order_id}
                        >
                            Mark as Collected
                            </button>
                        )}
                        {updatingOrderId === order.order_id && (
                            <p>Updating order...</p>
                            )}

            <h4>Items:</h4>

            {order.items.map((item, index) => (
              <p key={index}>
                {item.item_name} × {item.quantity}
              </p>
            ))}
          </section>
        ))
      )}
    </div>
  )

  




}

export default KitchenPage