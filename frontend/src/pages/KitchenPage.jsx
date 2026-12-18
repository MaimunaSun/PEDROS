import "./KitchenPage.css";
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getKitchenOrders, updateOrderStatus } from '../services/orderService'
import { getStoreMenu } from '../services/menuService'

function KitchenPage() {
  const { storeId } = useParams()

  const [orders, setOrders] = useState([])
  const [storeName, setStoreName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState(null)
  const [statusUpdateError, setStatusUpdateError] = useState('')


  // ==========================================
  // FETCH KITCHEN ORDERS AND STORE INFORMATION
  // AUTOMATICALLY REFRESH EVERY 10 SECONDS
  // ==========================================

  useEffect(() => {

    const fetchOrders = async () => {
      try {

        // Retrieve kitchen orders and store information
        const [data, menuData] = await Promise.all([
          getKitchenOrders(storeId),
          getStoreMenu(storeId)
        ])

        setOrders(data)
        setStoreName(menuData.store_name)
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


  // ==========================================
  // UPDATE ORDER STATUS
  // ==========================================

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
            )
      )

    } catch (error) {
      setStatusUpdateError(
        error.message || 'Unable to update order status.'
      )

    } finally {
      setUpdatingOrderId(null)
    }
  }


  // ==========================================
  // STATUS BUTTON
  // ==========================================

  const renderStatusButton = (order) => {

    const isUpdating = updatingOrderId === order.order_id

    if (order.order_status === 'Placed') {
      return (
        <button
          className="kitchen-action-button kitchen-start-button"
          onClick={() => handleStatusUpdate(order.order_id, 'Preparing')}
          disabled={isUpdating}
        >
          {isUpdating ? 'Updating...' : 'Start Preparing'}
        </button>
      )
    }

    if (order.order_status === 'Preparing') {
      return (
        <button
          className="kitchen-action-button kitchen-ready-button"
          onClick={() => handleStatusUpdate(order.order_id, 'Ready for Collection')}
          disabled={isUpdating}
        >
          {isUpdating ? 'Updating...' : 'Mark as Ready'}
        </button>
      )
    }

    if (order.order_status === 'Ready for Collection') {
      return (
        <button
          className="kitchen-action-button kitchen-collected-button"
          onClick={() => handleStatusUpdate(order.order_id, 'Collected')}
          disabled={isUpdating}
        >
          {isUpdating ? 'Updating...' : 'Mark as Collected'}
        </button>
      )
    }

    return null
  }


  // ==========================================
  // LOADING AND ERROR HANDLING
  // ==========================================

  if (loading) {
    return (
      <div className="kitchen-message">
        <p>Loading kitchen orders...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="kitchen-message kitchen-error">
        <p>{error}</p>
      </div>
    )
  }


  // ==========================================
  // KITCHEN DASHBOARD
  // ==========================================

  return (

    <div className="kitchen-page">

      {/* HEADER */}
      <header className="kitchen-header">

        <div className="kitchen-brand">
          PEDROS
          <span>KITCHEN DASHBOARD</span>
        </div>

        <div className="kitchen-welcome">

          <p className="kitchen-eyebrow">
            ORDER MANAGEMENT
          </p>

          <h1>Kitchen Dashboard</h1>

          <p>
            Manage incoming orders and update their preparation status.
          </p>

          <span className="kitchen-store-label">
            {storeName}
          </span>

        </div>

      </header>


      {/* MAIN CONTENT */}
      <main className="kitchen-main">

        <div className="kitchen-section-heading">

          <div>
            <h2>Active Orders</h2>
            <p>Orders waiting to be prepared or collected.</p>
          </div>

          <div className="kitchen-order-count">
            {orders.length} Active {orders.length === 1 ? 'Order' : 'Orders'}
          </div>

        </div>


        {/* STATUS UPDATE ERROR */}
        {statusUpdateError && (
          <div className="kitchen-status-error">
            {statusUpdateError}
          </div>
        )}


        {/* ORDER CARDS */}
        {orders.length === 0 ? (

          <div className="kitchen-empty-state">

            <h3>No Active Orders</h3>

            <p>
              There are currently no orders waiting in the kitchen.
              New orders will appear automatically.
            </p>

          </div>

        ) : (

          <div className="kitchen-orders-grid">

            {orders.map(order => (

              <section
                className="kitchen-order-card"
                key={order.order_id}
              >

                {/* ORDER HEADER */}
                <div className="kitchen-order-header">

                  <div>
                    <span className="kitchen-order-label">
                      ORDER NUMBER
                    </span>

                    <h3>{order.order_number}</h3>
                  </div>

                  <span
                    className={`kitchen-status-badge ${
                      order.order_status === 'Placed'
                        ? 'status-placed'
                        : order.order_status === 'Preparing'
                          ? 'status-preparing'
                          : 'status-ready'
                    }`}
                  >
                    {order.order_status}
                  </span>

                </div>


                {/* ORDER ITEMS */}
                <div className="kitchen-order-items">

                  <h4>Order Items</h4>

                  {order.items.map((item, index) => (

                    <div
                      className="kitchen-order-item"
                      key={index}
                    >

                      <span>{item.item_name}</span>

                      <strong>× {item.quantity}</strong>

                    </div>

                  ))}

                </div>


                {/* STATUS ACTION */}
                <div className="kitchen-order-actions">

                  {renderStatusButton(order)}

                </div>

              </section>

            ))}

          </div>

        )}

        <p className="kitchen-refresh-note">
          Orders refresh automatically every 10 seconds.
        </p>

      </main>


      {/* FOOTER */}
      <footer className="kitchen-footer">
        <p>Pedros Order-Ahead</p>
        <span>Kitchen Operations</span>
      </footer>

    </div>

  )
}

export default KitchenPage