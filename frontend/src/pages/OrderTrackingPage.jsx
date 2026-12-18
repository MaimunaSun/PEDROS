import "./OrderTrackingPage.css";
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

  // ==========================================
  // TRACK ORDER
  // ==========================================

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


  // ==========================================
  // AUTOMATICALLY REFRESH ORDER EVERY 10 SECONDS
  // ==========================================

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


  // ==========================================
  // PAGE INTERFACE
  // ==========================================

  return (

    <div className="order-tracking-page">

      {/* HEADER */}
      <header className="tracking-header">

        <div className="tracking-brand">
          PEDROS
          <span>ORDER AHEAD</span>
        </div>

        <div className="tracking-welcome">
          <p>ORDER STATUS</p>
          <h1>Track Your Order</h1>
          <span>
            Follow your order as it is prepared for collection.
          </span>
        </div>

      </header>


      {/* MAIN CONTENT */}
      <main className="tracking-main">

        {/* ORDER NUMBER SEARCH */}
        <section className="tracking-search-card">

          <h2>Find Your Order</h2>

          <p>
            Enter the order number provided when you placed your order.
          </p>

          <form
            className="tracking-form"
            onSubmit={handleTrackOrder}
          >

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
            <p className="tracking-error">
              {error}
            </p>
          )}

        </section>


        {/* ORDER DETAILS */}
        {order && (

          <section className="tracking-details-card">

            <div className="tracking-details-heading">

              <div>
                <p className="tracking-label">ORDER DETAILS</p>
                <h2>{order.order_number}</h2>
              </div>

              <span className="tracking-status">
                {order.order_status}
              </span>

            </div>


            {/* CUSTOMER AND STORE INFORMATION */}
            <div className="tracking-information">

              <div>
                <span>Customer</span>
                <strong>{order.customer_name}</strong>
              </div>

              <div>
                <span>Store</span>
                <strong>{order.store_name}</strong>
              </div>

            </div>


            {/* ORDERED ITEMS */}
            <div className="tracking-items">

              <h3>Items Ordered</h3>

              {order.items.map((item, index) => (

                <div className="tracking-item" key={index}>

                  <span>
                    {item.item_name} × {item.quantity}
                  </span>

                  <strong>
                    R{Number(item.subtotal).toFixed(2)}
                  </strong>

                </div>

              ))}

            </div>


            {/* TOTAL */}
            <div className="tracking-total">

              <span>Order Total</span>

              <strong>
                R{Number(order.total_amount).toFixed(2)}
              </strong>

            </div>


            <p className="tracking-refresh-note">
              Order information refreshes automatically every 10 seconds.
            </p>

          </section>

        )}


        {/* BACK BUTTON */}
        <button
          type="button"
          className="tracking-back-button"
          onClick={() => navigate(`/customer/${storeId}`)}
        >
          ← Back to Customer Home
        </button>

      </main>


      {/* FOOTER */}
      <footer className="tracking-footer">
        <p>Freshly prepared. Ready when you are.</p>
        <span>© Pedros Order-Ahead</span>
      </footer>

    </div>

  )
}

export default OrderTrackingPage