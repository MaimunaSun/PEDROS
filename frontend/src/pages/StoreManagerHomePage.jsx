import { useNavigate, useParams } from 'react-router-dom'

function StoreManagerHomePage() {
  const navigate = useNavigate()
  const { storeId } = useParams()

  return (
    <div className="store-manager-home">

      <header>
        <h1>Store Manager Portal</h1>
        <p>Welcome! What would you like to manage today?</p>
      </header>

      <div className="manager-options">

        {/* Daily Summary */}
        <div className="manager-option">
          <h2>Daily Summary</h2>

          <p>
            View today's sales, total orders and order status statistics.
          </p>

          <button
            onClick={() => navigate(`/manager/${storeId}/summary`)}
          >
            View Daily Summary
          </button>
        </div>

        {/* Store and Menu Management */}
        <div className="manager-option">
          <h2>Manage Store & Menu</h2>

          <p>
            Manage menu categories, menu items, prices and store availability.
          </p>

          <button
            onClick={() => navigate(`/manager/${storeId}/menu`)}
          >
            Manage Store & Menu
          </button>
        </div>

      </div>

      <button onClick={() => navigate('/')}>
        Back to Home
      </button>

    </div>
  )
}

export default StoreManagerHomePage