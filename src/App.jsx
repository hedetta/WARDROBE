

import './App.css'
import garland from './assets/garland.png'
import { removeBackground } from '@imgly/background-removal'
import { useState } from 'react'

const categories = [
  { number: '01', name: 'Tops' },
  { number: '02', name: 'Bottoms' },
  { number: '03', name: 'Dresses' },
  { number: '04', name: 'Shoes' },
  { number: '05', name: 'Accessories' },
]

const subcategories = {
  Tops: [
    'T-shirts',
    'Tops',
    'Long sleeves',
    'Shirts',
    'Blouses',
    'Sweaters',
    'Hoodies',
    'Cardigans',
  ],
  Bottoms: [
    'Jeans',
    'Trousers',
    'Sweatpants',
    'Shorts',
    'Skirts',
    'Leggings',
  ],
  Dresses: [
    'Mini dresses',
    'Midi dresses',
    'Maxi dresses',
    'Sundresses',
  ],
  Shoes: [
    'Sneakers',
    'Boots',
    'Heels',
    'Flats',
    'Sandals',
    'Loafers',
  ],
  Accessories: [
    'Bags',
    'Jewellery',
    'Belts',
    'Hats',
    'Scarves',
    'Sunglasses',
  ],
}

const sizes = [
  'XXS',
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  'XXXL',
  'One size',
  'Other',
]

const colors = [
  'Black',
  'White',
  'Gray',
  'Beige',
  'Brown',
  'Red',
  'Pink',
  'Orange',
  'Yellow',
  'Green',
  'Blue',
  'Purple',
  'Multicolour',
  'Other',
]

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function App() {
  // PAGE AND MODAL STATES
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activePage, setActivePage] = useState('overview')

  // WARDROBE ITEMS
  const [items, setItems] = useState(() =>
    readStorage('wardrobe-items')
  )

  // FAVOURITES
const [favourites, setFavourites] = useState(() =>
  readStorage('wardrobe-favourites')
)
  // WISHLIST
const [wishlist, setWishlist] = useState(() =>
  readStorage('wardrobe-wishlist')
)

const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false)
const [editingWishlistId, setEditingWishlistId] = useState(null)

const [wishlistName, setWishlistName] = useState('')
const [wishlistCategory, setWishlistCategory] = useState('Tops')
const [wishlistLink, setWishlistLink] = useState('')
const [wishlistNotes, setWishlistNotes] = useState('')
const [wishlistImage, setWishlistImage] = useState('')

  // OUTFITS: STORE ONLY ITEM IDS, NOT IMAGES
  const [outfits, setOutfits] = useState(() =>
    readStorage('wardrobe-outfits').map((outfit) => ({
      id: outfit.id,
      name: outfit.name || 'Untitled outfit',
      itemIds: Array.isArray(outfit.itemIds)
        ? outfit.itemIds
        : (outfit.items || []).map((item) =>
            typeof item === 'object' ? item.id : item
          ),
    }))
  )

  const [selectedItems, setSelectedItems] = useState([])
  const [activeCategory, setActiveCategory] = useState('All')
  const [outfitName, setOutfitName] = useState('')
  const [editingOutfitId, setEditingOutfitId] = useState(null)
  const [selectedOutfitId, setSelectedOutfitId] = useState(null)

  // ITEM FORM STATES
  const [itemName, setItemName] = useState('')
  const [itemCategory, setItemCategory] = useState('')
  const [itemSubcategory, setItemSubcategory] = useState('')
  const [itemSize, setItemSize] = useState('')
  const [customSize, setCustomSize] = useState('')
  const [itemColor, setItemColor] = useState('')
  const [customColor, setCustomColor] = useState('')
  const [itemImage, setItemImage] = useState('')
  const [editingItemId, setEditingItemId] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // CLOSET FILTER STATES
  const [closetSearch, setClosetSearch] = useState('')
  const [closetCategoryFilter, setClosetCategoryFilter] = useState('All')
  const [closetSubcategoryFilter, setClosetSubcategoryFilter] = useState('All')
  const [closetSizeFilter, setClosetSizeFilter] = useState('All')
  const [closetColorFilter, setClosetColorFilter] = useState('All')
  const [closetSort, setClosetSort] = useState('newest')
  
// FILTERED AND SORTED CLOSET ITEMS
const filteredItems = items
  .filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(closetSearch.toLowerCase())

    const matchesCategory =
      closetCategoryFilter === 'All' ||
      item.category === closetCategoryFilter

    const matchesSubcategory =
      closetSubcategoryFilter === 'All' ||
      item.subcategory === closetSubcategoryFilter

    const matchesSize =
      closetSizeFilter === 'All' ||
      item.size === closetSizeFilter

    const matchesColor =
      closetColorFilter === 'All' ||
      item.color === closetColorFilter

    return (
      matchesSearch &&
      matchesCategory &&
      matchesSubcategory &&
      matchesSize &&
      matchesColor
    )
  })
  .sort((a, b) => {
    switch (closetSort) {
      case 'oldest':
        return a.id - b.id

      case 'name-asc':
        return a.name.localeCompare(b.name)

      case 'name-desc':
        return b.name.localeCompare(a.name)

      case 'category':
        return a.category.localeCompare(b.category)

      case 'newest':
      default:
        return b.id - a.id
    }
  })

// RESET CLOSET FILTERS
function resetClosetFilters() {
  setClosetSearch('')
  setClosetCategoryFilter('All')
  setClosetSubcategoryFilter('All')
  setClosetSizeFilter('All')
  setClosetColorFilter('All')
  setClosetSort('newest')
}

  // RESET ITEM FORM
  function resetItemForm() {
    setItemName('')
    setItemCategory('')
    setItemSubcategory('')
    setItemSize('')
    setCustomSize('')
    setItemColor('')
    setCustomColor('')
    setItemImage('')
    setEditingItemId(null)
  }

  // IMAGE PROCESSING
  async function processImage(file) {
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      alert('Image must be smaller than 10 MB')
      return
    }

    try {
      setIsProcessing(true)

      const blob = await removeBackground(file)
      const image = await createImageBitmap(blob)

      const canvas = document.createElement('canvas')
      canvas.width = 600
      canvas.height = 700

      const ctx = canvas.getContext('2d')

      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, 600, 700)

      const scale = Math.min(
        520 / image.width,
        620 / image.height
      )

      const width = image.width * scale
      const height = image.height * scale

      const x = (600 - width) / 2
      const y = (700 - height) / 2

      ctx.drawImage(image, x, y, width, height)
      image.close()

      setItemImage(canvas.toDataURL('image/jpeg', 0.82))
    } catch (error) {
      console.error('Image processing error:', error)
      alert('Background removal failed. Please try another photo.')
    } finally {
      setIsProcessing(false)
    }
  }

  // SAVE OR UPDATE ITEM
  function handleSaveItem() {
    if (!itemName.trim() || !itemCategory || !itemSubcategory) {
      alert('Please fill in the item name, category and type')
      return
    }

    const finalSize =
      itemSize === 'Other'
        ? customSize.trim()
        : itemSize

    const finalColor =
      itemColor === 'Other'
        ? customColor.trim()
        : itemColor

    let updatedItems

    if (editingItemId !== null) {
      updatedItems = items.map((item) =>
        item.id === editingItemId
          ? {
              ...item,
              name: itemName.trim(),
              category: itemCategory,
              subcategory: itemSubcategory,
              size: finalSize,
              color: finalColor,
              image: itemImage,
            }
          : item
      )
    } else {
      const newItem = {
        id: Date.now(),
        name: itemName.trim(),
        category: itemCategory,
        subcategory: itemSubcategory,
        size: finalSize,
        color: finalColor,
        image: itemImage,
      }

      updatedItems = [...items, newItem]
    }

    try {
      localStorage.setItem(
        'wardrobe-items',
        JSON.stringify(updatedItems)
      )

      setItems(updatedItems)
      resetItemForm()
      setIsModalOpen(false)
    } catch (error) {
      console.error('Item save error:', error)
      alert(
        'Your browser storage is full. Try using a smaller photo.'
      )
    }
  }

  // EDIT ITEM
  function handleEditItem(item) {
    setEditingItemId(item.id)
    setItemName(item.name)
    setItemCategory(item.category)
    setItemSubcategory(item.subcategory || '')
    setItemImage(item.image || '')

    const savedSize = item.size || ''
    if (savedSize && !sizes.includes(savedSize)) {
      setItemSize('Other')
      setCustomSize(savedSize)
    } else {
      setItemSize(savedSize)
      setCustomSize('')
    }

    const savedColor = item.color || ''
    if (savedColor && !colors.includes(savedColor)) {
      setItemColor('Other')
      setCustomColor(savedColor)
    } else {
      setItemColor(savedColor)
      setCustomColor('')
    }

    setIsModalOpen(true)
  }

  // OPEN ADD ITEM MODAL
  function handleOpenAddModal() {
    resetItemForm()
    setIsModalOpen(true)
  }

  // DELETE ITEM
function handleDeleteItem(id) {
  const confirmed = window.confirm(
    'Are you sure you want to delete this item?'
  )

  if (!confirmed) return

  const updatedItems = items.filter(
    (item) => item.id !== id
  )

  const updatedFavourites = favourites.filter(
    (itemId) => itemId !== id
  )

  try {
    localStorage.setItem(
      'wardrobe-items',
      JSON.stringify(updatedItems)
    )

    localStorage.setItem(
      'wardrobe-favourites',
      JSON.stringify(updatedFavourites)
    )

    setItems(updatedItems)
    setFavourites(updatedFavourites)

    setSelectedItems((current) =>
      current.filter((item) => item.id !== id)
    )
  } catch (error) {
    console.error('Item delete error:', error)
    alert('Could not update your wardrobe.')
  }
}

  // TOGGLE FAVOURITE
function handleToggleFavourite(id) {
  const updatedFavourites = favourites.includes(id)
    ? favourites.filter((itemId) => itemId !== id)
    : [...favourites, id]

  try {
    localStorage.setItem(
      'wardrobe-favourites',
      JSON.stringify(updatedFavourites)
    )

    setFavourites(updatedFavourites)
  } catch (error) {
    console.error('Favourite error:', error)
    alert('Could not update favourites.')
  }
}

// GET FAVOURITE ITEMS
const favouriteItems = items.filter((item) =>
  favourites.includes(item.id)
)

  // RESET WISHLIST FORM
function resetWishlistForm() {
  setWishlistName('')
  setWishlistCategory('Tops')
  setWishlistLink('')
  setWishlistNotes('')
  setWishlistImage('')
  setEditingWishlistId(null)
}

// OPEN WISHLIST MODAL
function handleOpenWishlistModal() {
  resetWishlistForm()
  setIsWishlistModalOpen(true)
}

// SAVE WISHLIST ITEM
function handleSaveWishlistItem() {
  if (!wishlistName.trim()) {
    alert('Please enter an item name')
    return
  }

  const newItem = {
    id: editingWishlistId ?? Date.now(),
    name: wishlistName.trim(),
    category: wishlistCategory,
    link: wishlistLink.trim(),
    notes: wishlistNotes.trim(),
    image: wishlistImage,
    purchased: editingWishlistId !== null
      ? wishlist.find((item) => item.id === editingWishlistId)?.purchased || false
      : false,
  }

  const updatedWishlist = editingWishlistId !== null
    ? wishlist.map((item) =>
        item.id === editingWishlistId ? newItem : item
      )
    : [...wishlist, newItem]

  try {
    localStorage.setItem(
      'wardrobe-wishlist',
      JSON.stringify(updatedWishlist)
    )

    setWishlist(updatedWishlist)
    resetWishlistForm()
    setIsWishlistModalOpen(false)
  } catch (error) {
    console.error('Wishlist save error:', error)
    alert('Could not save item. Try using a smaller photo.')
  }
}

// EDIT WISHLIST ITEM
function handleEditWishlistItem(item) {
  setEditingWishlistId(item.id)
  setWishlistName(item.name)
  setWishlistCategory(item.category || 'Tops')
  setWishlistLink(item.link || '')
  setWishlistNotes(item.notes || '')
  setWishlistImage(item.image || '')
  setIsWishlistModalOpen(true)
}

// DELETE WISHLIST ITEM
function handleDeleteWishlistItem(id) {
  if (!window.confirm('Delete this wishlist item?')) return

  const updatedWishlist = wishlist.filter(
    (item) => item.id !== id
  )

  localStorage.setItem(
    'wardrobe-wishlist',
    JSON.stringify(updatedWishlist)
  )

  setWishlist(updatedWishlist)
}

// MARK AS PURCHASED
function handleTogglePurchased(id) {
  const updatedWishlist = wishlist.map((item) =>
    item.id === id
      ? { ...item, purchased: !item.purchased }
      : item
  )

  try {
    localStorage.setItem(
      'wardrobe-wishlist',
      JSON.stringify(updatedWishlist)
    )

    setWishlist(updatedWishlist)
  } catch (error) {
    alert('Could not update wishlist.')
  }
}

// PROCESS WISHLIST IMAGE
async function processWishlistImage(file) {
  if (!file) return

  if (file.size > 10 * 1024 * 1024) {
    alert('Image must be smaller than 10 MB')
    return
  }

  try {
    const image = await createImageBitmap(file)
    const canvas = document.createElement('canvas')

    const scale = Math.min(
      600 / image.width,
      700 / image.height,
      1
    )

    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)

    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)

    image.close()

    setWishlistImage(
      canvas.toDataURL('image/jpeg', 0.75)
    )
  } catch (error) {
    console.error('Wishlist image error:', error)
    alert('Could not load this image')
  }
}

  // SELECT OR REMOVE ITEM FROM OUTFIT
  function handleToggleOutfitItem(item) {
    setSelectedItems((current) => {
      const exists = current.some(
        (selected) => selected.id === item.id
      )

      if (exists) {
        return current.filter(
          (selected) => selected.id !== item.id
        )
      }

      return [...current, item]
    })
  }

  // START A NEW OUTFIT
  function handleNewOutfit() {
    setSelectedItems([])
    setOutfitName('')
    setEditingOutfitId(null)
  }

  // SAVE OR UPDATE OUTFIT
  function handleSaveOutfit() {
    if (selectedItems.length === 0) {
      alert('Add at least one item to your outfit')
      return
    }

    const newOutfit = {
      id: editingOutfitId ?? Date.now(),
      name: outfitName.trim() || `Outfit ${outfits.length + 1}`,
      itemIds: selectedItems.map((item) => item.id),
    }

    const updatedOutfits =
      editingOutfitId !== null
        ? outfits.map((outfit) =>
            outfit.id === editingOutfitId ? newOutfit : outfit
          )
        : [...outfits, newOutfit]

    try {
      localStorage.setItem(
        'wardrobe-outfits',
        JSON.stringify(updatedOutfits)
      )

      setOutfits(updatedOutfits)
      handleNewOutfit()

      alert('Outfit saved!')
    } catch (error) {
      console.error('Outfit save error:', error)
      alert(
        'Could not save outfit. Your browser storage may be full.'
      )
    }
  }

  // EDIT OUTFIT
  function handleEditOutfit(outfit) {
    const outfitItems = outfit.itemIds
      .map((id) => items.find((item) => item.id === id))
      .filter(Boolean)

    setSelectedItems(outfitItems)
    setOutfitName(outfit.name)
    setEditingOutfitId(outfit.id)
    setActivePage('outfits')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // OPEN OUTFIT DETAILS
  function handleOpenOutfitDetails(outfit) {
    setSelectedOutfitId(outfit.id)
    setActivePage('outfit-details')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // DELETE OUTFIT
  function handleDeleteOutfit(id) {
    const updatedOutfits = outfits.filter(
      (outfit) => outfit.id !== id
    )

    try {
      localStorage.setItem(
        'wardrobe-outfits',
        JSON.stringify(updatedOutfits)
      )

      setOutfits(updatedOutfits)
    } catch (error) {
      console.error('Outfit delete error:', error)
      alert('Could not update saved outfits.')
    }
  }

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <a
          className="logo"
          href="#"
          onClick={(event) => {
            event.preventDefault()
            setActivePage('overview')
          }}
        >
          WARDROBE<span>r</span>
        </a>

        <p className="menu-label">MENU</p>

        <nav>
          <a
            className={`nav-link ${activePage === 'overview' ? 'active' : ''}`}
            href="#"
            onClick={(event) => {
              event.preventDefault()
              setActivePage('overview')
            }}
          >
            Overview
          </a>

          <a
            className={`nav-link ${activePage === 'closet' ? 'active' : ''}`}
            href="#"
            onClick={(event) => {
              event.preventDefault()
              setActivePage('closet')
            }}
          >
            My closet
          </a>

          <a
            className={`nav-link ${activePage === 'outfits' ? 'active' : ''}`}
            href="#"
            onClick={(event) => {
              event.preventDefault()
              setActivePage('outfits')
            }}
          >
            Outfits
          </a>

<a
  className={`nav-link ${activePage === 'statistics' ? 'active' : ''}`}
  href="#"
  onClick={(event) => {
    event.preventDefault()
    setActivePage('statistics')
  }}
>
  Statistics
</a>

          <a
            className={`nav-link ${activePage === 'wishlist' ? 'active' : ''}`}
            href="#"
            onClick={(event) => {
              event.preventDefault()
              setActivePage('wishlist')
            }}
          >
            Wishlist
          </a>
        </nav>

<a
  className={`nav-link ${activePage === 'favourites' ? 'active' : ''}`}
  href="#"
  onClick={(event) => {
    event.preventDefault()
    setActivePage('favourites')
  }}
>
  Favourites
</a>

        <div className="sidebar-bottom">
          <span>PERSONAL STYLE ARCHIVE</span>
          <span>VERSION 01.0</span>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        {/* TOP BAR */}
        <header className="topbar">
          <span>YOUR PERSONAL SPACE</span>
          <span>2026 / 11</span>
        </header>

        {/* CHRISTMAS GARLAND */}
        <div className="holiday-decoration">
          <div className="garland-strip">
            {Array.from({ length: 4 }, (_, i) => (
              <img
                key={i}
                src={garland}
                alt="Christmas garland"
                className="christmas-garland"
              />
            ))}
          </div>
        </div>

        {/* OVERVIEW PAGE */}
        {activePage === 'overview' && (
          <>
            <section className="welcome">
              <p className="eyebrow">
                WELCOME TO YOUR ARCHIVE
              </p>

              <h1>
                Your closet.<br />
                Your rules<span>.</span>
              </h1>

              <p className="subtitle">
                A little space for everything you love to wear
              </p>

              <button
                className="add-button"
                onClick={handleOpenAddModal}
              >
                + ADD ITEM
              </button>
            </section>

            <section className="stats">
  <div className="stat">
    <span className="stat-label">TOTAL ITEMS</span>
    <strong>{items.length}</strong>
  </div>

  <div className="stat">
    <span className="stat-label">OUTFITS</span>
    <strong>
      {outfits.length.toString().padStart(2, '0')}
    </strong>
  </div>

  <div className="stat">
    <span className="stat-label">FAVOURITES</span>
    <strong>{favouriteItems.length.toString().padStart(2, '0')}</strong>
  </div>
</section>

           
            <section className="categories">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">EXPLORE</p>
                  <h2>Your categories</h2>
                </div>

                <span>VIEW ALL</span>
              </div>

              <div className="category-grid">
                {categories.map((category) => {
                  const count = items.filter(
                    (item) => item.category === category.name
                  ).length

                  return (
                    <article
                      className="category-card"
                      key={category.number}
                    >
                      <span className="category-number">
                        / {category.number}
                      </span>

                      <h3>{category.name}</h3>

                      <span className="category-count">
                        {count} ITEMS
                      </span>
                    </article>
                  )
                })}
              </div>
            </section>
          </>
        )}

        {/* MY CLOSET PAGE */}
        {activePage === 'closet' && (
          <section className="my-closet">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR COLLECTION</p>
                <h2>My closet</h2>
              </div>

              <span>{items.length} ITEMS</span>
            </div>

            <button
              className="add-button"
              onClick={handleOpenAddModal}
            >
              + ADD ITEM
            </button>

            {/* CLOSET FILTERS */}
            <div className="closet-filters">
              <input
                type="text"
                placeholder="Search your wardrobe..."
                value={closetSearch}
                onChange={(event) =>
                  setClosetSearch(event.target.value)
                }
              />

<select
  value={closetSort}
  onChange={(event) => setClosetSort(event.target.value)}
>
  <option value="newest">Newest first</option>
  <option value="oldest">Oldest first</option>
  <option value="name-asc">Name: A–Z</option>
  <option value="name-desc">Name: Z–A</option>
  <option value="category">By category</option>
</select>

              <select
                value={closetCategoryFilter}
                onChange={(event) => {
                  setClosetCategoryFilter(event.target.value)
                  setClosetSubcategoryFilter('All')
                }}
              >
                <option value="All">All categories</option>
                {categories.map((category) => (
                  <option
                    key={category.name}
                    value={category.name}
                  >
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={closetSubcategoryFilter}
                onChange={(event) =>
                  setClosetSubcategoryFilter(event.target.value)
                }
              >
                <option value="All">All types</option>
                {Object.entries(subcategories)
                  .filter(([category]) =>
                    closetCategoryFilter === 'All' ||
                    category === closetCategoryFilter
                  )
                  .flatMap(([, types]) => types)
                  .map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
              </select>

              <select
                value={closetSizeFilter}
                onChange={(event) =>
                  setClosetSizeFilter(event.target.value)
                }
              >
                <option value="All">All sizes</option>
                {[...new Set(items.map((item) => item.size).filter(Boolean))]
                  .sort()
                  .map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
              </select>

              <select
                value={closetColorFilter}
                onChange={(event) =>
                  setClosetColorFilter(event.target.value)
                }
              >
                <option value="All">All colors</option>
                {[...new Set(items.map((item) => item.color).filter(Boolean))]
                  .sort()
                  .map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
              </select>

              <button
                type="button"
                className="reset-filters-button"
                onClick={resetClosetFilters}
              >
                RESET FILTERS
              </button>
            </div>

            <p className="closet-results-count">
              SHOWING {filteredItems.length} OF {items.length} ITEMS
            </p>

            {items.length === 0 ? (
              <p className="empty-closet">
                Your closet is waiting for its first item...
              </p>
            ) : filteredItems.length === 0 ? (
              <p className="empty-closet">
                No items found. Try changing your filters.
              </p>
            ) : (
              <div className="items-grid">
                {filteredItems.map((item) => (
                  <article
                    className="item-card"
                    key={item.id}
                  >

                    <button
  type="button"
  className={`favourite-button ${
    favourites.includes(item.id) ? 'active' : ''
  }`}
  onClick={() => handleToggleFavourite(item.id)}
  aria-label="Toggle favourite"
>
  {favourites.includes(item.id) ? '♥' : '♡'}
</button>

                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                      />
                    ) : (
                      <div className="item-placeholder">
                        <span>NO PHOTO</span>
                      </div>
                    )}

                    <div className="item-info">
                      <h3>{item.name}</h3>
                      <span>
                        {[item.category, item.subcategory]
                          .filter(Boolean)
                          .join(' / ')}
                      </span>

                      <div className="item-meta">
  {item.size && (
    <span className="item-size-tag">
      {item.size}
    </span>
  )}

  {item.color && (
    <span className="item-color-tag">
      <span
        className={`color-dot color-${item.color.toLowerCase().replace(/\s+/g, '-')}`}
      />
      {item.color}
    </span>
  )}
</div>
                    </div>

                    <div className="item-actions">
                      <button
                        className="edit-item"
                        onClick={() => handleEditItem(item)}
                      >
                        EDIT
                      </button>

                      <button
                        className="delete-item"
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        DELETE
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* OUTFITS PAGE */}
        {activePage === 'outfits' && (
          <div className="outfits-page">
            <div className="page-heading">
              <span className="eyebrow">
                YOUR STYLE, YOUR RULES
              </span>

              <h1>Outfit Creator</h1>

              <p>
                Mix your pieces and create something unique
              </p>
            </div>

            <div className="outfit-builder">
              <section className="outfit-workspace">
                <div className="workspace-header">
                  <h2>YOUR OUTFIT</h2>
                  <span>{selectedItems.length} ITEMS</span>
                </div>

                <input
                  className="outfit-name-input"
                  type="text"
                  placeholder="Name your outfit..."
                  value={outfitName}
                  onChange={(event) =>
                    setOutfitName(event.target.value)
                  }
                />

                <div className="outfit-canvas">
                  {selectedItems.length === 0 ? (
                    <div className="empty-outfit">
                      <span>✳</span>
                      <h3>Your outfit starts here</h3>
                      <p>Select items from your wardrobe</p>
                    </div>
                  ) : (
                    <div className="selected-items-grid">
                      {selectedItems.map((item) => (
                        <div
                          className="selected-item"
                          key={item.id}
                        >
                          <button
                            className="remove-selected"
                            onClick={() =>
                              handleToggleOutfitItem(item)
                            }
                          >
                            ×
                          </button>

                          <img
                            src={item.image}
                            alt={item.name}
                          />

                          <span>{item.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  className="save-outfit-button"
                  onClick={handleSaveOutfit}
                >
                  {editingOutfitId !== null
                    ? 'SAVE CHANGES'
                    : 'SAVE OUTFIT'}
                </button>

                {editingOutfitId !== null && (
                  <button
                    className="edit-outfit-button"
                    onClick={handleNewOutfit}
                  >
                    CANCEL EDITING
                  </button>
                )}
              </section>

              <section className="outfit-wardrobe">
                <div className="workspace-header">
                  <h2>MY ITEMS</h2>
                  <span>{items.length} ITEMS</span>
                </div>

                <div className="outfit-filters">
                  {['All', ...categories].map((category) => {
                    const categoryName =
                      typeof category === 'string'
                        ? category
                        : category.name

                    return (
                      <button
                        key={categoryName}
                        type="button"
                        className={`outfit-filter ${
                          activeCategory === categoryName
                            ? 'active'
                            : ''
                        }`}
                        onClick={() =>
                          setActiveCategory(categoryName)
                        }
                      >
                        {categoryName}
                      </button>
                    )
                  })}
                </div>

                <div className="outfit-items-grid">
                  {items
                    .filter(
                      (item) =>
                        activeCategory === 'All' ||
                        item.category === activeCategory
                    )
                    .map((item) => {
                      const isSelected = selectedItems.some(
                        (selected) => selected.id === item.id
                      )

                      return (
                        <button
                          className={`outfit-item-card ${
                            isSelected ? 'selected' : ''
                          }`}
                          key={item.id}
                          onClick={() =>
                            handleToggleOutfitItem(item)
                          }
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                          />

                          <span>{item.name}</span>

                          <small>
                            {isSelected ? 'ADDED ✓' : 'ADD +'}
                          </small>
                        </button>
                      )
                    })}
                </div>

                {items.length === 0 && (
                  <p className="no-outfit-items">
                    Your wardrobe is empty. Add some clothes first!
                  </p>
                )}
              </section>
            </div>

            {/* SAVED OUTFITS */}
            <section className="saved-outfits-section">
              <div className="workspace-header">
                <h2>SAVED OUTFITS</h2>
                <span>{outfits.length} OUTFITS</span>
              </div>

              {outfits.length === 0 ? (
                <p className="no-outfit-items">
                  Your saved outfits will appear here
                </p>
              ) : (
                <div className="saved-outfits-grid">
                  {outfits.map((outfit) => {
                    const outfitItems = outfit.itemIds
                      .map((id) =>
                        items.find((item) => item.id === id)
                      )
                      .filter(Boolean)

                    return (
                      <div
                        className="saved-outfit-card"
                        key={outfit.id}
                      >
                        <div className="saved-outfit-images">
                          {outfitItems.map((item) => (
                            <img
                              key={item.id}
                              src={item.image}
                              alt={item.name}
                            />
                          ))}
                        </div>

                        <div className="saved-outfit-info">
                          <h3>{outfit.name}</h3>
                          <span>
                            {outfitItems.length} ITEMS
                          </span>
                        </div>

                        <div className="saved-outfit-actions">
                          <button
                            className="edit-outfit-button"
                            onClick={() => handleOpenOutfitDetails(outfit)}
                          >
                            VIEW
                          </button>

                          <button
                            className="edit-outfit-button"
                            onClick={() => handleEditOutfit(outfit)}
                          >
                            EDIT
                          </button>

                          <button
                            className="delete-outfit-button"
                            onClick={() =>
                              handleDeleteOutfit(outfit.id)
                            }
                          >
                            DELETE
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* OUTFIT DETAILS PAGE */}
        {activePage === 'outfit-details' && (() => {
          const outfit = outfits.find(
            (item) => item.id === selectedOutfitId
          )

          if (!outfit) {
            return (
              <section className="my-closet">
                <h2>Outfit not found</h2>
                <button
                  className="edit-outfit-button"
                  onClick={() => setActivePage('outfits')}
                >
                  BACK TO OUTFITS
                </button>
              </section>
            )
          }

          const outfitItems = outfit.itemIds
            .map((id) => items.find((item) => item.id === id))
            .filter(Boolean)

          return (
            <section className="my-closet outfit-details-page">

              <button
                className="edit-outfit-button"
                onClick={() => setActivePage('outfits')}
              >
                ← BACK TO OUTFITS
              </button>

              <div className="outfit-details-heading">
                <div>
                  <span className="eyebrow">
                    WARDROBE / OUTFIT ARCHIVE
                  </span>
                  <h1>{outfit.name}</h1>
                  <p>A closer look at your personal style</p>
                </div>

                <span className="outfit-details-number">
                  {outfitItems.length.toString().padStart(2, '0')} PIECES
                </span>
              </div>

              <div className="items-grid">
                {outfitItems.map((item) => (
                  <article className="item-card" key={item.id}>
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <div className="item-placeholder">
                        <span>NO PHOTO</span>
                      </div>
                    )}

                    <div className="item-info">
                      <h3>{item.name}</h3>
                      <span>
                        {[item.category, item.subcategory]
                          .filter(Boolean)
                          .join(' / ')}
                      </span>
                    </div>
                  </article>
                ))}
              </div>

              {outfitItems.length === 0 && (
                <p className="empty-closet">
                  There are no items in this outfit
                </p>
              )}

              <div className="saved-outfit-actions">
                <button
                  className="edit-outfit-button"
                  onClick={() => handleEditOutfit(outfit)}
                >
                  EDIT OUTFIT
                </button>

                <button
                  className="delete-outfit-button"
                  onClick={() => {
                    if (window.confirm('Delete this outfit?')) {
                      handleDeleteOutfit(outfit.id)
                      setSelectedOutfitId(null)
                      setActivePage('outfits')
                    }
                  }}
                >
                  DELETE OUTFIT
                </button>
              </div>

            </section>
          )
        })()}

        
{/* STATISTICS PAGE */}
{activePage === 'statistics' && (
  <section className="statistics-page">
    <div className="page-heading">
      <p className="eyebrow">YOUR PERSONAL DATA</p>
      <h1>Wardrobe statistics</h1>
      <p>A little overview of your personal style</p>
    </div>

    <div className="statistics-overview">
      <div className="statistics-card">
        <span>TOTAL ITEMS</span>
        <strong>{items.length}</strong>
      </div>

      <div className="statistics-card">
        <span>SAVED OUTFITS</span>
        <strong>{outfits.length}</strong>
      </div>

      <div className="statistics-card">
        <span>CATEGORIES</span>
        <strong>
          {categories.filter((category) =>
            items.some((item) => item.category === category.name)
          ).length}
        </strong>
      </div>
    </div>

    <div className="statistics-grid">
      <div className="statistics-panel">
        <p className="eyebrow">01 / CATEGORIES</p>
        <h2>What's in your closet</h2>

        {categories.map((category) => {
          const count = items.filter(
            (item) => item.category === category.name
          ).length

          const percentage = items.length
            ? (count / items.length) * 100
            : 0

          return (
            <div className="statistics-row" key={category.name}>
              <div className="statistics-row-label">
                <span>{category.name}</span>
                <span>{count}</span>
              </div>

              <div className="statistics-bar">
                <div style={{ width: `${percentage}%` }} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="statistics-panel">
        <p className="eyebrow">02 / COLORS</p>
        <h2>Your color palette</h2>

        {(() => {
          const colorCounts = items.reduce((acc, item) => {
            if (item.color) {
              acc[item.color] = (acc[item.color] || 0) + 1
            }
            return acc
          }, {})

          const sortedColors = Object.entries(colorCounts)
            .sort((a, b) => b[1] - a[1])

          if (sortedColors.length === 0) {
            return <p className="statistics-empty">No color data yet</p>
          }

          return sortedColors.map(([color, count]) => (
            <div className="statistics-color-row" key={color}>
              <span className="statistics-color-name">
                <span className={`color-dot color-${color.toLowerCase().replace(/\s+/g, '-')}`} />
                {color}
              </span>
              <strong>{count}</strong>
            </div>
          ))
        })()}
      </div>

      <div className="statistics-panel">
        <p className="eyebrow">03 / SIZES</p>
        <h2>Size distribution</h2>

        {(() => {
          const sizeCounts = items.reduce((acc, item) => {
            if (item.size) {
              acc[item.size] = (acc[item.size] || 0) + 1
            }
            return acc
          }, {})

          const sortedSizes = Object.entries(sizeCounts)
            .sort((a, b) => a[0].localeCompare(b[0]))

          if (sortedSizes.length === 0) {
            return <p className="statistics-empty">No size data yet</p>
          }

          return sortedSizes.map(([size, count]) => (
            <div className="statistics-size-row" key={size}>
              <span>{size}</span>
              <strong>{count}</strong>
            </div>
          ))
        })()}
      </div>

      <div className="statistics-panel statistics-note">
        <p className="eyebrow">04 / YOUR STYLE</p>
        <h2>A wardrobe is a story</h2>
        <p>
          Every piece in your collection is a little part of your
          personal style. Keep exploring, collecting and creating.
        </p>
        <span>WARDROBE — YOUR PERSONAL SPACE</span>
      </div>
    </div>
  </section>
)}

{/* WISHLIST PAGE */}
{activePage === 'wishlist' && (
  <section className="wishlist-page">
    <div className="page-heading">
      <p className="eyebrow">SAVED INSPIRATION</p>
      <h1>My wishlist</h1>
      <p>Things you love and want to make yours</p>
    </div>

    <div className="wishlist-toolbar">
      <span>{wishlist.length} SAVED ITEMS</span>

      <button
        className="add-button"
        onClick={handleOpenWishlistModal}
      >
        + ADD TO WISHLIST
      </button>
    </div>

    {wishlist.length === 0 ? (
      <div className="wishlist-empty">
        <span>✳</span>
        <h2>Your wishlist is waiting</h2>
        <p>Save the pieces you've been dreaming about</p>
        <button
          className="add-button"
          onClick={handleOpenWishlistModal}
        >
          ADD YOUR FIRST ITEM
        </button>
      </div>
    ) : (
      <div className="wishlist-grid">
        {wishlist.map((item) => (
          <article
            className={`wishlist-card ${item.purchased ? 'purchased' : ''}`}
            key={item.id}
          >
            <div className="wishlist-image">
              {item.image ? (
                <img src={item.image} alt={item.name} />
              ) : (
                <div className="wishlist-image-placeholder">
                  NO PHOTO
                </div>
              )}

              {item.purchased && (
                <span className="purchased-label">
                  PURCHASED
                </span>
              )}
            </div>

            <div className="wishlist-card-info">
              <span className="eyebrow">
                {item.category}
              </span>

              <h3>{item.name}</h3>

              {item.notes && (
                <p>{item.notes}</p>
              )}

              <div className="wishlist-card-actions">
                <button
                  onClick={() => handleEditWishlistItem(item)}
                >
                  EDIT
                </button>

                <button
                  onClick={() => handleTogglePurchased(item.id)}
                >
                  {item.purchased ? 'UNDO' : 'GOT IT'}
                </button>

                <button
                  onClick={() => handleDeleteWishlistItem(item.id)}
                >
                  DELETE
                </button>
              </div>

              {item.link && (
                <a
                  className="wishlist-link"
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  VIEW PRODUCT ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    )}
  </section>
)}

{/* FAVOURITES PAGE */}
{activePage === 'favourites' && (
  <section className="my-closet favourites-page">
    <div className="section-heading">
      <div>
        <p className="eyebrow">YOUR MOST LOVED PIECES</p>
        <h2>Favourites ♥</h2>
      </div>

      <span>{favouriteItems.length} ITEMS</span>
    </div>

    {favouriteItems.length === 0 ? (
      <p className="empty-closet">
        Your favourite pieces will appear here
      </p>
    ) : (
      <div className="items-grid">
        {favouriteItems.map((item) => (
          <article className="item-card" key={item.id}>
            <button
              type="button"
              className="favourite-button active"
              onClick={() => handleToggleFavourite(item.id)}
            >
              ♥
            </button>

            {item.image ? (
              <img src={item.image} alt={item.name} />
            ) : (
              <div className="item-placeholder">
                <span>NO PHOTO</span>
              </div>
            )}

            <div className="item-info">
              <h3>{item.name}</h3>
              <span>
                {[item.category, item.subcategory]
                  .filter(Boolean)
                  .join(' / ')}
              </span>
            </div>

            <div className="item-actions">
              <button
                className="edit-item"
                onClick={() => handleEditItem(item)}
              >
                EDIT
              </button>

              <button
                className="delete-item"
                onClick={() => handleDeleteItem(item.id)}
              >
                DELETE
              </button>
            </div>
          </article>
        ))}
      </div>
    )}
  </section>
)}


{/* WISHLIST MODAL */}
{isWishlistModalOpen && (
  <div className="modal-overlay">
    <div className="modal wishlist-modal">
      <div className="modal-header">
        <h2>
          {editingWishlistId !== null
            ? 'Edit wishlist item'
            : 'Add to wishlist'}
        </h2>

        <button
          className="close-button"
          onClick={() => {
            resetWishlistForm()
            setIsWishlistModalOpen(false)
          }}
        >
          CLOSE
        </button>
      </div>

      <p>Save something you've been dreaming about</p>

      <input
        type="text"
        placeholder="Item name"
        value={wishlistName}
        onChange={(event) =>
          setWishlistName(event.target.value)
        }
      />

      <select
        value={wishlistCategory}
        onChange={(event) =>
          setWishlistCategory(event.target.value)
        }
      >
        {categories.map((category) => (
          <option
            key={category.name}
            value={category.name}
          >
            {category.name}
          </option>
        ))}
      </select>

      <input
        type="url"
        placeholder="Product link (optional)"
        value={wishlistLink}
        onChange={(event) =>
          setWishlistLink(event.target.value)
        }
      />

      <textarea
        placeholder="Notes... (optional)"
        value={wishlistNotes}
        onChange={(event) =>
          setWishlistNotes(event.target.value)
        }
        rows={3}
      />

      <label className="image-upload">
        <span>UPLOAD PRODUCT PHOTO</span>

        <input
          type="file"
          accept="image/*"
          onChange={(event) => {
            processWishlistImage(event.target.files[0])
            event.target.value = ''
          }}
        />
      </label>

      {wishlistImage && (
        <img
          src={wishlistImage}
          alt="Wishlist preview"
          className="item-preview"
        />
      )}

      <button
        className="save-button"
        onClick={handleSaveWishlistItem}
      >
        {editingWishlistId !== null
          ? 'SAVE CHANGES'
          : 'SAVE TO WISHLIST'}
      </button>
    </div>
  </div>
)}

        {/* ADD / EDIT ITEM MODAL */}
        {isModalOpen && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>
                  {editingItemId !== null
                    ? 'Edit item'
                    : 'Add new item'}
                </h2>

                <button
                  className="close-button"
                  onClick={() => {
                    resetItemForm()
                    setIsModalOpen(false)
                  }}
                >
                  CLOSE
                </button>
              </div>

              <p>Start building your personal archive</p>

              <input
                type="text"
                placeholder="Item name"
                value={itemName}
                onChange={(event) =>
                  setItemName(event.target.value)
                }
              />

              <select
                value={itemCategory}
                onChange={(event) => {
                  setItemCategory(event.target.value)
                  setItemSubcategory('')
                }}
              >
                <option value="" disabled>
                  Select category
                </option>

                {categories.map((category) => (
                  <option
                    key={category.name}
                    value={category.name}
                  >
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={itemSubcategory}
                onChange={(event) =>
                  setItemSubcategory(event.target.value)
                }
                disabled={!itemCategory}
              >
                <option value="" disabled>
                  Select type
                </option>

                {(subcategories[itemCategory] || []).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>

              <select
                value={itemSize}
                onChange={(event) =>
                  setItemSize(event.target.value)
                }
              >
                <option value="">Select size (optional)</option>
                {sizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>

              {itemSize === 'Other' && (
                <input
                  type="text"
                  placeholder="Enter your size"
                  value={customSize}
                  onChange={(event) =>
                    setCustomSize(event.target.value)
                  }
                />
              )}

              <select
                value={itemColor}
                onChange={(event) =>
                  setItemColor(event.target.value)
                }
              >
                <option value="">Select color (optional)</option>
                {colors.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>

              {itemColor === 'Other' && (
                <input
                  type="text"
                  placeholder="Enter color"
                  value={customColor}
                  onChange={(event) =>
                    setCustomColor(event.target.value)
                  }
                />
              )}

              <label className="image-upload">
                <span>UPLOAD ITEM PHOTO</span>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files[0]
                    processImage(file)
                    event.target.value = ''
                  }}
                />
              </label>

              {isProcessing && (
                <p className="processing-message">
                  REMOVING BACKGROUND... PLEASE WAIT
                </p>
              )}

              {itemImage && (
                <img
                  src={itemImage}
                  alt="Item preview"
                  className="item-preview"
                />
              )}

              <button
                className="save-button"
                onClick={handleSaveItem}
                disabled={isProcessing}
              >
                {isProcessing
                  ? 'PROCESSING...'
                  : editingItemId !== null
                    ? 'SAVE CHANGES'
                    : 'SAVE ITEM'}
              </button>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer>
          <span>WARDROBE - PERSONAL STYLE ARCHIVE</span>
          <span>MADE WITH INTENTION.</span>
        </footer>

      </main>
    </div>
  )
}

export default App
