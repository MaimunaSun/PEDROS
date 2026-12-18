import { useNavigate, useParams } from 'react-router-dom'

function CustomerHomePage() {
  const navigate = useNavigate()
  const { storeId } = useParams()

  return (
    <div className="customer-home">
      <header>
        <h1>Welcome to Pedros Order-Ahead</h1>
        <p>What would you like to do today?</p>
      </header>

      <div className="customer-options">
        <div className="customer-option">
          <h2>Place an Order</h2>
          <p>Browse our menu, choose your favourite meals and place your order.</p>

          <button onClick={() => navigate(`/customer/${storeId}/order`)}>
            Place an Order
          </button>
        </div>

        <div className="customer-option">
          <h2>Track an Order</h2>
          <p>Already placed an order? Check its current preparation status.</p>

          <button onClick={() => navigate(`/customer/${storeId}/track`)}>
            Track an Order
          </button>
        </div>
      </div>
    </div>
  )
}

export default CustomerHomePage