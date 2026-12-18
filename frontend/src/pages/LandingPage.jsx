import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function LandingPage() {
  const [selectedStore, setSelectedStore] = useState(null)
  const [selectedRole, setSelectedRole] = useState(null)
  const navigate = useNavigate()

  const stores = [
    {
      id: 1,
      name: 'Umhlanga',
      location: 'Umhlanga, Durban',
      description: 'Order from our Umhlanga branch',
    },
    {
      id: 2,
      name: 'Pinetown',
      location: 'Pinetown, Durban',
      description: 'Order from our Pinetown branch',
    },
  ]

  const roles = [
    {
      id: 'customer',
      name: 'Customer',
      description: 'Browse the menu, place orders and track your collection.',
      icon: '🛍️',
    },
    {
      id: 'kitchen',
      name: 'Kitchen Staff',
      description: 'View incoming orders and manage order preparation.',
      icon: '👨‍🍳',
    },
    {
      id: 'manager',
      name: 'Store Manager',
      description: 'Manage menu availability and view daily sales.',
      icon: '📊',
    },
  ]

  const handleContinue = () => {
    if (!selectedStore || !selectedRole) return
    navigate(`/${selectedRole.id}/${selectedStore.id}`)
}

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <h1>PEDROS</h1>
          <span>ORDER AHEAD</span>
        </div>

        <div className="header-tagline">
          Freshly prepared. Ready when you are.
        </div>
      </header>

      <main className="main-content">
        <section className="welcome-section">
          <p className="eyebrow">WELCOME TO PEDROS</p>

          <h2>
            Good food.
            <br />
            <span>No waiting.</span>
          </h2>

          <p className="welcome-description">
            Order your favourites ahead of time and collect
            them fresh from your selected Pedros store.
          </p>
        </section>

        <section className="selection-section">
          <div className="section-heading">
            <span className="step-number">01</span>

            <div>
              <h3>Select your store</h3>
              <p>Where would you like to order from?</p>
            </div>
          </div>

          <div className="store-grid">
            {stores.map((store) => (
              <button
                key={store.id}
                className={`store-card ${
                  selectedStore?.id === store.id ? 'selected' : ''
                }`}
                onClick={() => setSelectedStore(store)}
              >
                <div className="store-icon">📍</div>

                <div className="store-details">
                  <h4>{store.name}</h4>
                  <p>{store.location}</p>
                  <span>{store.description}</span>
                </div>

                <div className="selection-indicator">
                  {selectedStore?.id === store.id ? '✓' : '+'}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="selection-section">
          <div className="section-heading">
            <span className="step-number">02</span>

            <div>
              <h3>Choose your role</h3>
              <p>How would you like to access the system?</p>
            </div>
          </div>

          <div className="role-grid">
            {roles.map((role) => (
              <button
                key={role.id}
                className={`role-card ${
                  selectedRole?.id === role.id ? 'selected' : ''
                }`}
                onClick={() => setSelectedRole(role)}
              >
                <div className="role-icon">{role.icon}</div>

                <h4>{role.name}</h4>

                <p>{role.description}</p>

                <div className="role-indicator">
                  {selectedRole?.id === role.id ? '✓ Selected' : 'Select role'}
                </div>
              </button>
            ))}
          </div>
        </section>

        <div className="continue-section">
          <button
            className="continue-button"
            disabled={!selectedStore || !selectedRole}
            onClick={handleContinue}
          >
            Continue →
          </button>

          <p>
            {!selectedStore || !selectedRole
              ? 'Please select a store and role to continue.'
              : `Ready to continue to ${selectedStore.name} as ${selectedRole.name}.`}
          </p>
        </div>
      </main>

      <footer className="footer">
        <p>© 2026 Pedros Order-Ahead System</p>
        <p>Fresh food. Convenient collection.</p>
      </footer>
    </div>
  )

  
}



export default LandingPage