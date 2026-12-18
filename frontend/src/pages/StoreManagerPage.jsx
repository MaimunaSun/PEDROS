import "./StoreManagerPage.css";
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getDailySummary } from '../services/storeService'

function StoreManagerPage() {
  const { storeId } = useParams()
  const navigate = useNavigate()

  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ==========================================
  // FETCH DAILY SUMMARY
  // AUTOMATICALLY REFRESH EVERY 10 SECONDS
  // ==========================================

  useEffect(() => {

    const fetchSummary = async () => {
      try {
        setError('')

        const summaryData = await getDailySummary(storeId)

        setSummary(summaryData)

      } catch (error) {
        setError(error.message || 'Unable to retrieve daily summary.')

      } finally {
        setLoading(false)
      }
    }

    // Fetch summary immediately
    fetchSummary()

    // Automatically refresh every 10 seconds
    const interval = setInterval(fetchSummary, 10000)

    // Clear interval when leaving the page
    return () => clearInterval(interval)

  }, [storeId])


  // ==========================================
  // LOADING AND ERROR HANDLING
  // ==========================================

  if (loading) {
    return (
      <div className="summary-message">
        <p>Loading daily summary...</p>
      </div>
    )
  }

  if (error && !summary) {
    return (
      <div className="summary-message summary-error">
        <p>{error}</p>
        <button onClick={() => navigate(`/manager/${storeId}`)}>
          Back to Manager Portal
        </button>
      </div>
    )
  }


  // ==========================================
  // DAILY SUMMARY DASHBOARD
  // ==========================================

  return (

    <div className="store-manager-page">

      {/* HEADER */}
      <header className="summary-header">

        <div className="summary-brand">
          PEDROS
          <span>STORE MANAGEMENT</span>
        </div>

        <div className="summary-welcome">

          <p className="summary-eyebrow">
            STORE PERFORMANCE
          </p>

          <h1>Daily Sales Summary</h1>

          <p>
            Monitor your store's daily sales and order performance.
          </p>

        </div>

      </header>


      {/* MAIN CONTENT */}
      <main className="summary-main">

        {error && (
          <div className="summary-error-banner">
            {error}
          </div>
        )}

        {summary && (

          <>

            {/* SUMMARY DATE */}
            <div className="summary-section-heading">

              <div>
                <h2>Today's Overview</h2>
                <p>Daily performance at a glance.</p>
              </div>

              <div className="summary-date">
                {summary.date}
              </div>

            </div>


            {/* KEY PERFORMANCE CARDS */}
            <div className="summary-stats-grid">

              {/* TOTAL ORDERS */}
              <section className="summary-stat-card">

                <span className="summary-stat-label">
                  TOTAL ORDERS
                </span>

                <h3>{summary.total_orders}</h3>

                <p>Orders received today</p>

              </section>


              {/* TOTAL SALES */}
              <section className="summary-stat-card summary-sales-card">

                <span className="summary-stat-label">
                  TOTAL SALES
                </span>

                <h3>
                  R{Number(summary.total_sales).toFixed(2)}
                </h3>

                <p>Total sales recorded today</p>

              </section>

            </div>


            {/* ORDER STATUS SUMMARY */}
            <section className="summary-status-section">

              <div className="summary-status-heading">

                <h2>Order Status Summary</h2>

                <p>
                  Breakdown of orders by their current status.
                </p>

              </div>


              <div className="summary-status-grid">

                <div className="summary-status-card">

                  <span className="summary-status-dot status-dot-placed"></span>

                  <p>Placed</p>

                  <h3>
                    {summary.order_status_summary.placed}
                  </h3>

                </div>


                <div className="summary-status-card">

                  <span className="summary-status-dot status-dot-preparing"></span>

                  <p>Preparing</p>

                  <h3>
                    {summary.order_status_summary.preparing}
                  </h3>

                </div>


                <div className="summary-status-card">

                  <span className="summary-status-dot status-dot-ready"></span>

                  <p>Ready for Collection</p>

                  <h3>
                    {summary.order_status_summary.ready_for_collection}
                  </h3>

                </div>


                <div className="summary-status-card">

                  <span className="summary-status-dot status-dot-collected"></span>

                  <p>Collected</p>

                  <h3>
                    {summary.order_status_summary.collected}
                  </h3>

                </div>

              </div>

            </section>


            {/* REFRESH INFORMATION */}
            <p className="summary-refresh-note">
              Sales and order information refreshes automatically every 10 seconds.
            </p>

          </>

        )}


        {/* BACK BUTTON */}
        <button
          className="summary-back-button"
          onClick={() => navigate(`/manager/${storeId}`)}
        >
          ← Back to Manager Portal
        </button>

      </main>


      {/* FOOTER */}
      <footer className="summary-footer">

        <p>Pedros Order-Ahead</p>

        <span>Store Management</span>

      </footer>

    </div>

  )
}

export default StoreManagerPage