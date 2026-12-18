import "./CustomerHomePage.css";
import { useNavigate, useParams } from 'react-router-dom'

function CustomerHomePage() {
  const navigate = useNavigate()
  const { storeId } = useParams()

  return (
    <div className="customer-home">

      {/* HEADER */}
      <header className="customer-home-header">

        <div className="customer-home-brand">
          PEDROS
          <span>ORDER AHEAD</span>
        </div>

        <div className="customer-home-welcome">
          <p className="customer-home-eyebrow">
            WELCOME TO PEDROS
          </p>

          <h1>Good food. Less waiting.</h1>

          <p>
            Order your favourite meals ahead of time
            and collect them from your selected store.
          </p>
        </div>

      </header>


      {/* CUSTOMER OPTIONS */}
      <main className="customer-home-main">

        <div className="customer-home-intro">
          <h2>What would you like to do today?</h2>

          <p>
            Choose an option below to get started.
          </p>
        </div>


        <div className="customer-options">

          {/* PLACE AN ORDER */}
          <section className="customer-option">

            <div className="customer-option-number">
              01
            </div>

            <h2>Place an Order</h2>

            <p>
              Browse our menu, choose your favourite
              meals and place your order for collection.
            </p>

            <button
              className="customer-home-button"
              onClick={() => navigate(`/customer/${storeId}/order`)}
            >
              Browse Menu
              <span>→</span>
            </button>

          </section>


          {/* TRACK AN ORDER */}
          <section className="customer-option">

            <div className="customer-option-number">
              02
            </div>

            <h2>Track an Order</h2>

            <p>
              Already placed an order? Check its
              current preparation status and see
              when it is ready for collection.
            </p>

            <button
              className="customer-home-button customer-track-button"
              onClick={() => navigate(`/customer/${storeId}/track`)}
            >
              Track My Order
              <span>→</span>
            </button>

          </section>

        </div>

      </main>


      {/* FOOTER */}
      <footer className="customer-home-footer">
        <p>Freshly prepared. Ready when you are.</p>
        <span>© Pedros Order-Ahead</span>
      </footer>

    </div>
  )
}

export default CustomerHomePage