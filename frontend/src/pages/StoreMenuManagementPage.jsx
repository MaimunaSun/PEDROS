import './StoreMenuManagementPage.css'
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

import {
  getStoreMenu,
  getMenuCategories,
  createMenuCategory,
  updateMenuCategory,
  deleteMenuCategory,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
} from '../services/menuService'

import { updateMenuAvailability } from '../services/storeService'


function StoreMenuManagementPage() {

  const { storeId } = useParams()
  const navigate = useNavigate()

  // ==========================================
  // STORE AND MENU STATE
  // ==========================================

  const [storeName, setStoreName] = useState('')
  const [categories, setCategories] = useState([])
  const [menuItems, setMenuItems] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ==========================================
  // CATEGORY STATE
  // ==========================================

  const [newCategoryName, setNewCategoryName] = useState('')
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [editingCategoryName, setEditingCategoryName] = useState('')

  const [categoryMessage, setCategoryMessage] = useState('')
  const [categoryError, setCategoryError] = useState('')

  // ==========================================
  // MENU ITEM STATE
  // ==========================================

  const [newItemName, setNewItemName] = useState('')
  const [newItemDescription, setNewItemDescription] = useState('')
  const [newItemPrice, setNewItemPrice] = useState('')
  const [newItemImageUrl, setNewItemImageUrl] = useState('')
  const [newItemCategoryId, setNewItemCategoryId] = useState('')

  const [editingItemId, setEditingItemId] = useState(null)
  const [editingItemName, setEditingItemName] = useState('')
  const [editingItemDescription, setEditingItemDescription] = useState('')
  const [editingItemPrice, setEditingItemPrice] = useState('')
  const [editingItemImageUrl, setEditingItemImageUrl] = useState('')

  const [itemMessage, setItemMessage] = useState('')
  const [itemError, setItemError] = useState('')

  const [creatingItem, setCreatingItem] = useState(false)
  const [updatingItemId, setUpdatingItemId] = useState(null)


  // ==========================================
  // RETRIEVE MENU DATA
  // AUTOMATIC REFRESH EVERY 10 SECONDS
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
          setError(error.message || 'Unable to retrieve menu information.')
        }

      } finally {

        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchMenuData()

    const interval = setInterval(fetchMenuData, 10000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }

  }, [storeId])


  // ==========================================
  // REFRESH MENU DATA AFTER CHANGES
  // ==========================================

  const refreshMenuData = async () => {

    const [categoryData, menuData] = await Promise.all([
      getMenuCategories(),
      getStoreMenu(storeId)
    ])

    setCategories(categoryData)
    setMenuItems(menuData.menu)
    setStoreName(menuData.store_name)
  }


  // ==========================================
  // CREATE MENU CATEGORY
  // ==========================================

  const handleCreateCategory = async (event) => {

    event.preventDefault()

    setCategoryMessage('')
    setCategoryError('')

    if (!newCategoryName.trim()) {
      setCategoryError('Please enter a category name.')
      return
    }

    try {

      const result = await createMenuCategory({
        category_name: newCategoryName.trim()
      })

      setCategoryMessage(result.message)
      setNewCategoryName('')

      await refreshMenuData()

    } catch (error) {

      setCategoryError(error.message)
    }
  }


  // ==========================================
  // UPDATE MENU CATEGORY
  // ==========================================

  const handleUpdateCategory = async (event, categoryId) => {

    event.preventDefault()

    setCategoryMessage('')
    setCategoryError('')

    if (!editingCategoryName.trim()) {
      setCategoryError('Please enter a category name.')
      return
    }

    try {

      const result = await updateMenuCategory(categoryId, {
        category_name: editingCategoryName.trim()
      })

      setCategoryMessage(result.message)

      setEditingCategoryId(null)
      setEditingCategoryName('')

      await refreshMenuData()

    } catch (error) {

      setCategoryError(error.message)
    }
  }


  // ==========================================
  // DELETE MENU CATEGORY
  // ==========================================

  const handleDeleteCategory = async (categoryId) => {

    const confirmed = window.confirm(
      'Are you sure you want to delete this category?'
    )

    if (!confirmed) return

    setCategoryMessage('')
    setCategoryError('')

    try {

      const result = await deleteMenuCategory(categoryId)

      setCategoryMessage(result.message)

      await refreshMenuData()

    } catch (error) {

      setCategoryError(error.message)
    }
  }


  // ==========================================
  // CREATE MENU ITEM
  // ==========================================

  const handleCreateMenuItem = async (event) => {

    event.preventDefault()

    setItemMessage('')
    setItemError('')

    if (!newItemCategoryId) {
      setItemError('Please select a menu category.')
      return
    }

    if (!newItemName.trim()) {
      setItemError('Please enter a menu item name.')
      return
    }

    if (!newItemPrice || Number(newItemPrice) <= 0) {
      setItemError('Please enter a valid price.')
      return
    }

    try {

      setCreatingItem(true)

      const itemData = {
        category_id: Number(newItemCategoryId),
        item_name: newItemName.trim(),
        description: newItemDescription.trim() || null,
        price: Number(newItemPrice),
        image_url: newItemImageUrl.trim() || null
      }

      const result = await createMenuItem(itemData)

      setItemMessage(result.message)

      setNewItemName('')
      setNewItemDescription('')
      setNewItemPrice('')
      setNewItemImageUrl('')
      setNewItemCategoryId('')

      await refreshMenuData()

    } catch (error) {

      setItemError(error.message)

    } finally {

      setCreatingItem(false)
    }
  }


  // ==========================================
  // START EDITING MENU ITEM
  // ==========================================

  const handleStartEditingItem = (item) => {

    setEditingItemId(item.menu_item_id)
    setEditingItemName(item.item_name)
    setEditingItemDescription(item.description || '')
    setEditingItemPrice(item.price)
    setEditingItemImageUrl(item.image_url || '')

    setItemMessage('')
    setItemError('')
  }


  // ==========================================
  // CANCEL MENU ITEM EDITING
  // ==========================================

  const handleCancelEditingItem = () => {

    setEditingItemId(null)
    setEditingItemName('')
    setEditingItemDescription('')
    setEditingItemPrice('')
    setEditingItemImageUrl('')
  }


  // ==========================================
  // UPDATE MENU ITEM
  // ==========================================

  const handleUpdateMenuItem = async (event, itemId) => {

    event.preventDefault()

    setItemMessage('')
    setItemError('')

    if (!editingItemName.trim()) {
      setItemError('Please enter a menu item name.')
      return
    }

    if (!editingItemPrice || Number(editingItemPrice) <= 0) {
      setItemError('Please enter a valid price.')
      return
    }

    try {

      setUpdatingItemId(itemId)

      const itemData = {
        item_name: editingItemName.trim(),
        description: editingItemDescription.trim() || null,
        price: Number(editingItemPrice),
        image_url: editingItemImageUrl.trim() || null
      }

      const result = await updateMenuItem(itemId, itemData)

      setItemMessage(result.message)

      handleCancelEditingItem()

      await refreshMenuData()

    } catch (error) {

      setItemError(error.message)

    } finally {

      setUpdatingItemId(null)
    }
  }


  // ==========================================
  // DELETE MENU ITEM
  // ==========================================

  const handleDeleteMenuItem = async (item) => {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.item_name}"?`
    )

    if (!confirmed) return

    setItemMessage('')
    setItemError('')

    try {

      const result = await deleteMenuItem(item.menu_item_id)

      setItemMessage(result.message)

      await refreshMenuData()

    } catch (error) {

      setItemError(error.message)
    }
  }


  // ==========================================
  // UPDATE STORE-SPECIFIC AVAILABILITY
  // ==========================================

  const handleAvailabilityChange = async (item) => {

    const newAvailability = !item.is_available

    try {

      setUpdatingItemId(item.menu_item_id)

      await updateMenuAvailability(
        storeId,
        item.menu_item_id,
        newAvailability
      )

      setMenuItems(previousItems =>
        previousItems.map(menuItem =>
          menuItem.menu_item_id === item.menu_item_id
            ? {
                ...menuItem,
                is_available: newAvailability
              }
            : menuItem
        )
      )

    } catch (error) {

      setError(error.message)

    } finally {

      setUpdatingItemId(null)
    }
  }


  // ==========================================
  // LOADING AND ERROR HANDLING
  // ==========================================

  if (loading) {
    return <p>Loading menu management...</p>
  }

  if (error && !menuItems.length) {
    return <p className="error-message">{error}</p>
  }


  // ==========================================
  // PAGE INTERFACE
  // ==========================================

  return (

    <div className="store-menu-management">

      <h1>Menu Management</h1>

      <h2>{storeName}</h2>

      <p>
        Manage shared menu categories and menu items,
        as well as availability for this store.
      </p>

      {error && (
        <p className="error-message">{error}</p>
      )}


      {/* ======================================
          CATEGORY MANAGEMENT
      ====================================== */}

      <section>

        <h2>Manage Menu Categories</h2>

        {categoryMessage && (
          <p>{categoryMessage}</p>
        )}

        {categoryError && (
          <p className="error-message">{categoryError}</p>
        )}

        <form onSubmit={handleCreateCategory}>

          <h3>Add New Category</h3>

          <input
            type="text"
            value={newCategoryName}
            onChange={(event) => setNewCategoryName(event.target.value)}
            placeholder="Enter category name"
            required
          />

          <button type="submit">
            Add Category
          </button>

        </form>

        <h3>Existing Categories</h3>

        {categories.map(category => (

          <div key={category.category_id}>

            {editingCategoryId === category.category_id ? (

              <form
                onSubmit={(event) =>
                  handleUpdateCategory(event, category.category_id)
                }
              >

                <input
                  type="text"
                  value={editingCategoryName}
                  onChange={(event) =>
                    setEditingCategoryName(event.target.value)
                  }
                  required
                />

                <button type="submit">
                  Save Changes
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingCategoryId(null)
                    setEditingCategoryName('')
                  }}
                >
                  Cancel
                </button>

              </form>

            ) : (

              <>

                <h4>{category.category_name}</h4>

                <button
                  onClick={() => {
                    setEditingCategoryId(category.category_id)
                    setEditingCategoryName(category.category_name)
                  }}
                >
                  Rename Category
                </button>

                <button
                  onClick={() => handleDeleteCategory(category.category_id)}
                >
                  Delete Category
                </button>

              </>

            )}

          </div>

        ))}

      </section>


      {/* ======================================
          CREATE MENU ITEM
      ====================================== */}

      <section className="menu-management-section">

        <h2>Add New Menu Item</h2>

        {itemMessage && (
          <p className="success-message">{itemMessage}</p>
        )}

        {itemError && (
          <p className="error-message">{itemError}</p>
        )}

        <form onSubmit={handleCreateMenuItem}>

          <label>Category</label>

          <select
            value={newItemCategoryId}
            onChange={(event) => setNewItemCategoryId(event.target.value)}
            required
          >

            <option value="">Select a category</option>

            {categories.map(category => (
              <option
                key={category.category_id}
                value={category.category_id}
              >
                {category.category_name}
              </option>
            ))}

          </select>

          <label>Item Name</label>

          <input
            type="text"
            value={newItemName}
            onChange={(event) => setNewItemName(event.target.value)}
            placeholder="Enter item name"
            required
          />

          <label>Description</label>

          <textarea
            value={newItemDescription}
            onChange={(event) => setNewItemDescription(event.target.value)}
            placeholder="Enter item description"
          />

          <label>Price (R)</label>

          <input
            type="number"
            min="0.01"
            step="0.01"
            value={newItemPrice}
            onChange={(event) => setNewItemPrice(event.target.value)}
            placeholder="Enter price"
            required
          />

          <label>Image URL (Optional)</label>

          <input
            type="text"
            value={newItemImageUrl}
            onChange={(event) => setNewItemImageUrl(event.target.value)}
            placeholder="Enter image URL"
          />

          <button type="submit" disabled={creatingItem}>
            {creatingItem ? 'Adding Item...' : 'Add Menu Item'}
          </button>

        </form>

      </section>


      {/* ======================================
          MENU ITEMS AND AVAILABILITY
      ====================================== */}

      <section>

        <h2>Menu Items</h2>

        {categories.map(category => {

          const categoryItems = menuItems.filter(
            item => item.category_name === category.category_name
          )

          return (

            <div key={category.category_id}>

              <h3>{category.category_name}</h3>

              {categoryItems.length === 0 ? (

                <p>No menu items in this category.</p>

              ) : (

                categoryItems.map(item => (

                  <div key={item.menu_item_id}>

                    {editingItemId === item.menu_item_id ? (

                      <form
                        onSubmit={(event) =>
                          handleUpdateMenuItem(event, item.menu_item_id)
                        }
                      >

                        <h4>Edit {item.item_name}</h4>

                        <label>Item Name</label>

                        <input
                          type="text"
                          value={editingItemName}
                          onChange={(event) =>
                            setEditingItemName(event.target.value)
                          }
                          required
                        />

                        <label>Description</label>

                        <textarea
                          value={editingItemDescription}
                          onChange={(event) =>
                            setEditingItemDescription(event.target.value)
                          }
                        />

                        <label>Price (R)</label>

                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={editingItemPrice}
                          onChange={(event) =>
                            setEditingItemPrice(event.target.value)
                          }
                          required
                        />

                        <label>Image URL</label>

                        <input
                          type="text"
                          value={editingItemImageUrl}
                          onChange={(event) =>
                            setEditingItemImageUrl(event.target.value)
                          }
                        />

                        <button
                          type="submit"
                          disabled={updatingItemId === item.menu_item_id}
                        >
                          {updatingItemId === item.menu_item_id
                            ? 'Saving...'
                            : 'Save Changes'}
                        </button>

                        <button
                          type="button"
                          onClick={handleCancelEditingItem}
                        >
                          Cancel
                        </button>

                      </form>

                    ) : (

                      <>

                        <h4>{item.item_name}</h4>

                        <p>{item.description}</p>

                        <p>
                          Price: R{Number(item.price).toFixed(2)}
                        </p>

                        <p>
                          Availability:{' '}
                          {item.is_available ? 'Available' : 'Unavailable'}
                        </p>

                        <button
                          onClick={() => handleStartEditingItem(item)}
                        >
                          Edit Item
                        </button>

                        <button
                          onClick={() => handleDeleteMenuItem(item)}
                        >
                          Delete Item
                        </button>

                        <button
                          onClick={() => handleAvailabilityChange(item)}
                          disabled={updatingItemId === item.menu_item_id}
                        >
                          {updatingItemId === item.menu_item_id
                            ? 'Updating...'
                            : item.is_available
                              ? 'Mark as Unavailable'
                              : 'Mark as Available'}
                        </button>

                      </>

                    )}

                  </div>

                ))

              )}

            </div>

          )
        })}

      </section>


      {/* ======================================
          RETURN TO MANAGER PORTAL
      ====================================== */}

      <button onClick={() => navigate(`/manager/${storeId}`)}>
        Back to Manager Portal
      </button>

    </div>

  )
}


export default StoreMenuManagementPage