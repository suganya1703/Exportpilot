import React, { createContext, useContext, useState } from 'react'
import { SEED_PRODUCTS, INITIAL_NOTIFICATIONS } from '../data/mockData'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [products, setProducts] = useState(SEED_PRODUCTS)
  const [currentProduct, setCurrentProduct] = useState(null)
  const [wizardStep, setWizardStep] = useState(0)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activePage, setActivePage] = useState('landing')
  const [activeSection, setActiveSection] = useState('overview')
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [lowBandwidth, setLowBandwidth] = useState(false)

  const addProduct = (product) => {
    const newProduct = {
      ...product,
      id: Date.now(),
      status: 'Draft',
      readiness: 0,
      markets: [],
      hsCode: null,
    }
    setProducts(prev => [newProduct, ...prev])
    setCurrentProduct(newProduct)
    return newProduct
  }

  const updateProduct = (id, updates) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates } : p))
    )
    if (currentProduct?.id === id) {
      setCurrentProduct(prev => ({ ...prev, ...updates }))
    }
  }

  const markAllRead = () =>
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))

  const markRead = (id) =>
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))

  const unreadCount = notifications.filter(n => !n.read).length

  const stats = {
    total: products.length,
    docsGenerated: products.filter(p => p.status !== 'Draft').length * 3,
    marketsIdentified: [...new Set(products.flatMap(p => p.markets))].length,
    avgReadiness: Math.round(
      products.reduce((sum, p) => sum + (p.readiness || 0), 0) / products.length
    ),
  }

  return (
    <AppContext.Provider value={{
      products,
      currentProduct,
      setCurrentProduct,
      wizardStep,
      setWizardStep,
      sidebarOpen,
      setSidebarOpen,
      activePage,
      setActivePage,
      activeSection,
      setActiveSection,
      addProduct,
      updateProduct,
      notifications,
      markAllRead,
      markRead,
      unreadCount,
      lowBandwidth,
      setLowBandwidth,
      stats,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
