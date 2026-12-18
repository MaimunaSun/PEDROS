import "./StoreManagerHomePage.css";
import { useNavigate, useParams } from 'react-router-dom'

function StoreManagerHomePage() {
  const navigate = useNavigate()
  const { storeId } = useParams()

  return (

    <div className="store-manager-home">

      {/* HEADER */}
      <header className="manager-header">

        <div className="manager-brand">
          PEDROS
          <span>STORE MANAGEMENT</span>
        </div>

        <div className="manager-welcome">

          <p className="manager-eyebrow">
            MANAGEMENT PORTAL
          </p>

          <h1>Store Manager Dashboard</h1>

          <p>
            Manage your store operations, monitor performance
            and keep your menu up to date.
          </p>

        </div>

      </header>


      {/* MAIN CONTENT */}
      <main className="manager-main">

        <div className="manager-intro">
          <h2>What would you like to manage today?</h2>

          <p>
            Select an option below to access your store management tools.
          </p>
        </div>


        {/* MANAGEMENT OPTIONS */}
        <div className="manager-options">

          {/* DAILY SUMMARY */}
          <section className="manager-option">

            <div className="manager-option-number">
              01
            </div>

            <h2>Daily Summary</h2>

            <p>
              View today's sales, total orders and order status
              statistics. Monitor your store's daily performance.
            </p>

            <button
              className="manager-button"
              onClick={() => navigate(`/manager/${storeId}/summary`)}
            >
              View Daily Summary
              <span>→</span>
            </button>

          </section>


          {/* STORE AND MENU MANAGEMENT */}
          <section className="manager-option">

            <div className="manager-option-number">
              02
            </div>

            <h2>Manage Store & Menu</h2>

            <p>
              Manage menu categories, menu items, prices
              and item availability at your store.
            </p>

            <button
              className="manager-button manager-menu-button"
              onClick={() => navigate(`/manager/${storeId}/menu`)}
            >
              Manage Store & Menu
              <span>→</span>
            </button>

          </section>

        </div>


        {/* BACK TO HOME */}
        <div className="manager-back-section">

          <button
            className="manager-back-button"
            onClick={() => navigate('/')}
          >
            ← Back to Home
          </button>

        </div>

      </main>


      {/* FOOTER */}
      <footer className="manager-footer">

        <p>Pedros Order-Ahead</p>

        <span>Store Management</span>

      </footer>

    </div>

  )
}

export default StoreManagerHomePage