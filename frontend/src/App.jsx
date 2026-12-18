import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import CustomerHomePage from './pages/CustomerHomePage'
import CustomerPage from './pages/CustomerPage'
import OrderTrackingPage from './pages/OrderTrackingPage'
import KitchenPage from './pages/KitchenPage'
import StoreManagerPage from './pages/StoreManagerPage'
import StoreManagerHomePage from './pages/StoreManagerHomePage'
import StoreMenuManagementPage from './pages/StoreMenuManagementPage'
import './App.css'

function App() {
  return (
    <Routes>
      {/* Landing page */}
      <Route path="/" element={<LandingPage />} />

      {/* Customer pages */}
      <Route path="/customer/:storeId" element={<CustomerHomePage />} />
      <Route path="/customer/:storeId/order" element={<CustomerPage />} />
      <Route path="/customer/:storeId/track" element={<OrderTrackingPage />} />

      {/* Kitchen page */}
      <Route path="/kitchen/:storeId" element={<KitchenPage />} />

      {/* Store Manager pages */}
      <Route path="/manager/:storeId" element={<StoreManagerHomePage />} />
      <Route path="/manager/:storeId/summary" element={<StoreManagerPage />} />
      <Route path="/manager/:storeId/menu" element={<StoreMenuManagementPage />} />
    </Routes>
  )
}

export default App