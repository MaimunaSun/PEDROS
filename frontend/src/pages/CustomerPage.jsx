import "./CustomerPage.css";
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'

import {
  getStoreMenu,
  getMenuCategories
} from '../services/menuService'

import { createOrder } from '../services/orderService'


function CustomerPage() {
  const { storeId } = useParams()
  const idempotencyKeyRef = useRef(null)

  // Store and menu state
  const [storeName, setStoreName] = useState('')
  const [menuItems, setMenuItems] = useState([])
  const [categories, setCategories] = useState([])

  // Loading and error state
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Shopping cart state
  const [cart, setCart] = useState([])
  const [orderConfirmation, setOrderConfirmation] = useState(null)

  // Checkout state
  const [submitting, setSubmitting] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')

  // Calculate cart total
  const cartTotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  )


  // ==========================================
  // ADD ITEM TO CART
  // ==========================================

  const addToCart = (item) => {

    if (!item.is_available) {
      setCheckoutError(`${item.item_name} is no longer available.`)
      return
    }

    setCheckoutError('')

    setCart(currentCart => {

      const existingItem = currentCart.find(
        cartItem => cartItem.menu_item_id === item.menu_item_id
      )

      if (existingItem) {
        return currentCart.map(cartItem =>
          cartItem.menu_item_id === item.menu_item_id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      }

      return [...currentCart, { ...item, quantity: 1 }]
    })
  }


  // ==========================================
  // INCREASE ITEM QUANTITY
  // ==========================================

  const increaseQuantity = (itemId) => {

    setCart(currentCart =>
      currentCart.map(item =>
        item.menu_item_id === itemId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    )
  }


  // ==========================================
  // DECREASE ITEM QUANTITY
  // ==========================================

  const decreaseQuantity = (itemId) => {

    setCart(currentCart =>
      currentCart
        .map(item =>
          item.menu_item_id === itemId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter(item => item.quantity > 0)
    )
  }


  // ==========================================
  // REMOVE ITEM FROM CART
  // ==========================================

  const removeFromCart = (itemId) => {

    setCart(currentCart =>
      currentCart.filter(item => item.menu_item_id !== itemId)
    )
  }


  // ==========================================
  // HANDLE CUSTOMER CHECKOUT
  // ==========================================

  const handleCheckout = async () => {

    setCheckoutError('')

    // Check whether any cart items have become unavailable
    const unavailableItems = cart.filter(cartItem => {

      const currentMenuItem = menuItems.find(
        menuItem => menuItem.menu_item_id === cartItem.menu_item_id
      )

      return !currentMenuItem || !currentMenuItem.is_available
    })

    if (unavailableItems.length > 0) {

      setCheckoutError(
        `The following items are no longer available: ${
          unavailableItems.map(item => item.item_name).join(', ')
        }. Please remove them from your cart before checking out.`
      )

      return
    }

    // Validate customer details
    if (!customerName.trim()) {
      setCheckoutError('Please enter your first name.')
      return
    }

    if (!/^\d{10}$/.test(customerPhone)) {
      setCheckoutError('Please enter a valid 10-digit mobile number.')
      return
    }

    if (cart.length === 0) {
      setCheckoutError('Your cart is empty.')
      return
    }

    try {

      setSubmitting(true)

      // Generate a unique key for this checkout attempt
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = crypto.randomUUID()
      }

      const idempotencyKey = idempotencyKeyRef.current

      // Prepare order information
      const orderData = {
        store_id: Number(storeId),
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        items: cart.map(item => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity
        }))
      }

      // Send order information to the backend
      const result = await createOrder(orderData, idempotencyKey)

      // Save order confirmation
      setOrderConfirmation(result)
      idempotencyKeyRef.current = null

      // Clear shopping cart
      setCart([])

    } catch (error) {

      setCheckoutError(error.message || 'Unable to place your order.')

    } finally {

      setSubmitting(false)
    }
  }


  // ==========================================
  // RETRIEVE MENU CATEGORIES AND MENU ITEMS
  // AUTOMATICALLY REFRESH EVERY 10 SECONDS
  // ==========================================

  useEffect(() => {

    let isMounted = true

    const fetchMenuData = async () => {

      try {

        const [categoryData, menuData] = await Promise.all([
          getMenuCategories(),
          getStoreMenu(storeId)
        ])

        if (isMounted) {
          setCategories(categoryData)
          setStoreName(menuData.store_name)
          setMenuItems(menuData.menu)
          setError('')
        }

      } catch (error) {

        if (isMounted) {
          setError('Unable to load the menu. Please try again.')
        }

      } finally {

        if (isMounted) {
          setLoading(false)
        }
      }
    }

    // Retrieve data immediately when the page opens
    fetchMenuData()

    // Automatically refresh every 10 seconds
    const interval = setInterval(fetchMenuData, 10000)

    // Stop refreshing when the page is closed
    return () => {
      isMounted = false
      clearInterval(interval)
    }

  }, [storeId])


  // ==========================================
  // LOADING AND ERROR HANDLING
  // ==========================================

  if (loading) {
    return (
      <div className="customer-message">
        <p>Loading menu...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="customer-message customer-error">
        <p>{error}</p>
      </div>
    )
  }


  // ==========================================
  // PAGE INTERFACE
  // ==========================================

  return (

    <div className="customer-page">

      {/* PAGE HEADER */}
      <div className="customer-header">

        <h1>{storeName}</h1>

        <p>Welcome! Browse our menu and place your order.</p>

      </div>


      {/* ======================================
          SHOPPING CART
      ====================================== */}

      <section className="customer-cart">

        <h2>Your Cart</h2>

        {cart.length === 0 ? (

          <p className="customer-empty-cart">
            Your cart is empty.
          </p>

        ) : (

          <div className="customer-cart-content">

            {cart.map(item => (

              <div
                className="customer-cart-item"
                key={item.menu_item_id}
              >

                <h3>{item.item_name}</h3>

                <div className="customer-quantity-controls">

                  <button
                    className="customer-quantity-button"
                    onClick={() => decreaseQuantity(item.menu_item_id)}
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    className="customer-quantity-button"
                    onClick={() => increaseQuantity(item.menu_item_id)}
                  >
                    +
                  </button>

                </div>

                <p>
                  Subtotal: R{(Number(item.price) * item.quantity).toFixed(2)}
                </p>

                <button
                  className="customer-remove-button"
                  onClick={() => removeFromCart(item.menu_item_id)}
                >
                  Remove
                </button>

              </div>

            ))}

            <h3 className="customer-cart-total">
              Cart Total: R{cartTotal.toFixed(2)}
            </h3>

          </div>

        )}

      </section>


      {/* ======================================
          MENU CATEGORIES AND ITEMS
      ====================================== */}

      <div className="customer-menu">

        <h2 className="customer-menu-heading">
          Our Menu
        </h2>

        {categories.map(category => {

          const categoryItems = menuItems.filter(
            item => item.category_name === category.category_name
          )

          return (

            <section
              className="customer-category"
              key={category.category_id}
            >

              <h2>{category.category_name}</h2>

              {categoryItems.length === 0 ? (

                <p className="customer-empty-category">
                  No items currently available in this category.
                </p>

              ) : (

                <div className="customer-menu-grid">

                  {categoryItems.map(item => (

                    <div
                      className="customer-menu-card"
                      key={item.menu_item_id}
                    >

                      <h3>{item.item_name}</h3>

                      <p className="customer-item-description">
                        {item.description}
                      </p>

                      <p className="customer-item-price">
                        R{Number(item.price).toFixed(2)}
                      </p>

                      {item.is_available ? (

                        <button
                          className="customer-add-button"
                          onClick={() => addToCart(item)}
                        >
                          Add to Cart
                        </button>

                      ) : (

                        <button
                          className="customer-unavailable-button"
                          disabled
                        >
                          Unavailable
                        </button>

                      )}

                    </div>

                  ))}

                </div>

              )}

            </section>

          )
        })}

      </div>


      {/* ======================================
          CHECKOUT
      ====================================== */}

      <section className="customer-checkout">

        <h2>Checkout</h2>

        <div className="customer-form-group">

          <label>First Name</label>

          <input
            type="text"
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            placeholder="Enter your first name"
          />

        </div>

        <div className="customer-form-group">

          <label>Mobile Number</label>

          <input
            type="tel"
            value={customerPhone}
            onChange={(event) => setCustomerPhone(event.target.value)}
            placeholder="Enter your mobile number"
          />

        </div>

        <h3 className="customer-checkout-total">
          Order Total: R{
            orderConfirmation
              ? Number(orderConfirmation.total_amount).toFixed(2)
              : cartTotal.toFixed(2)
          }
        </h3>

        {checkoutError && (

          <p className="customer-checkout-error">
            {checkoutError}
          </p>

        )}

        <button
          className="customer-place-order-button"
          onClick={handleCheckout}
          disabled={cart.length === 0 || submitting}
        >
          {submitting ? 'Placing Order...' : 'Place Order'}
        </button>

      </section>


      {/* ======================================
          ORDER CONFIRMATION
      ====================================== */}

      {orderConfirmation && (

        <div className="customer-confirmation">

          <h3>Order Placed Successfully!</h3>

          <p>Your order number is:</p>

          <h2>{orderConfirmation.order_number}</h2>

          <p>Store: {orderConfirmation.store_name}</p>

          <p>
            Order Total: R{Number(orderConfirmation.total_amount).toFixed(2)}
          </p>

          <p>Status: {orderConfirmation.order_status}</p>

        </div>

      )}

    </div>

  )
}


export default CustomerPage