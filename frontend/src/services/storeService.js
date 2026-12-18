//const API_BASE_URL = 'http://127.0.0.1:8000/api'
//const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api`
const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api`

// Update menu item availability for a specific store
export const updateMenuAvailability = async (storeId, menuItemId, isAvailable) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/menu/${storeId}/${menuItemId}/availability`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          is_available: isAvailable
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to update menu availability.')
    }

    return data

  } catch (error) {
    console.error('Menu availability update error:', error)
    throw error
  }
}


// Retrieve the daily sales summary for a specific store
export const getDailySummary = async (storeId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/orders/store/${storeId}/daily-summary`,
      {
        cache: 'no-store'
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to retrieve daily summary.')
    }

    return data

  } catch (error) {
    console.error('Daily summary error:', error)
    throw error
  }
}