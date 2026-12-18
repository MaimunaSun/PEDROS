//const API_BASE_URL = 'http://127.0.0.1:8000/api'
//const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api`
const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api`
// Retrieve the complete menu for a specific store
export const getStoreMenu = async (storeId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/menu/${storeId}`,
      { cache: 'no-store' }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to retrieve menu.')
    }

    return data

  } catch (error) {
    console.error('Menu service error:', error)
    throw error
  }
}


// Retrieve all menu categories
export const getMenuCategories = async () => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/menu/categories`,
      { cache: 'no-store' }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to retrieve categories.')
    }

    return data

  } catch (error) {
    console.error('Category retrieval error:', error)
    throw error
  }
}


// Create a menu category
export const createMenuCategory = async (categoryData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/menu/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(categoryData)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to create category.')
    }

    return data

  } catch (error) {
    console.error('Category creation error:', error)
    throw error
  }
}


// Update a menu category
export const updateMenuCategory = async (categoryId, categoryData) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/menu/categories/${categoryId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(categoryData)
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to update category.')
    }

    return data

  } catch (error) {
    console.error('Category update error:', error)
    throw error
  }
}


// Delete a menu category
export const deleteMenuCategory = async (categoryId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/menu/categories/${categoryId}`,
      {
        method: 'DELETE'
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to delete category.')
    }

    return data

  } catch (error) {
    console.error('Category deletion error:', error)
    throw error
  }
}


// Retrieve menu items belonging to a specific category
export const getCategoryItems = async (categoryId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/menu/categories/${categoryId}/items`,
      { cache: 'no-store' }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to retrieve category items.')
    }

    return data

  } catch (error) {
    console.error('Category items retrieval error:', error)
    throw error
  }
}


// Create a menu item
export const createMenuItem = async (itemData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/menu/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(itemData)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to create menu item.')
    }

    return data

  } catch (error) {
    console.error('Menu item creation error:', error)
    throw error
  }
}


// Update selected menu item information
export const updateMenuItem = async (menuItemId, itemData) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/menu/items/${menuItemId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(itemData)
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to update menu item.')
    }

    return data

  } catch (error) {
    console.error('Menu item update error:', error)
    throw error
  }
}


// Delete a menu item
export const deleteMenuItem = async (menuItemId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/menu/items/${menuItemId}`,
      {
        method: 'DELETE'
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'Failed to delete menu item.')
    }

    return data

  } catch (error) {
    console.error('Menu item deletion error:', error)
    throw error
  }
}