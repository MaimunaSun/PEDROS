import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getDailySummary } from '../services/storeService'

function StoreManagerPage() {
  const { storeId } = useParams()
  const navigate = useNavigate()

  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Retrieve daily summary and refresh every 10 seconds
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


  if (loading) {
    return <p>Loading daily summary...</p>
  }

  if (error && !summary) {
    return <p className="error-message">{error}</p>
  }


  return (
    <div className="store-manager-page">

      <h1>Daily Sales Summary</h1>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {summary && (
        <section>

          <h2>Today's Summary</h2>

          <p>
            <strong>Date:</strong> {summary.date}
          </p>

          <p>
            <strong>Total Orders:</strong> {summary.total_orders}
          </p>

          <p>
            <strong>Total Sales:</strong> R
            {Number(summary.total_sales).toFixed(2)}
          </p>

          <h3>Order Status Summary</h3>

          <p>
            Placed: {summary.order_status_summary.placed}
          </p>

          <p>
            Preparing: {summary.order_status_summary.preparing}
          </p>

          <p>
            Ready for Collection:{' '}
            {summary.order_status_summary.ready_for_collection}
          </p>

          <p>
            Collected: {summary.order_status_summary.collected}
          </p>

        </section>
      )}

      <button onClick={() => navigate(`/manager/${storeId}`)}>
        Back to Manager Portal
      </button>

    </div>
  )
}

export default StoreManagerPage