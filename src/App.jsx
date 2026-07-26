import React from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Navbar from './components/layout/Navbar'
import Sidebar from './components/layout/Sidebar'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Wizard from './pages/Wizard'
import ChatBot from './components/chat/ChatBot'

function AppShell() {
  const { activePage, lowBandwidth } = useApp()
  const showSidebar = activePage === 'dashboard' || activePage === 'wizard'

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      {showSidebar && <Sidebar />}

      <main className={lowBandwidth ? 'low-bw' : ''}>
        {activePage === 'landing'   && <Landing />}
        {activePage === 'dashboard' && <Dashboard />}
        {activePage === 'wizard'    && <Wizard />}
      </main>

      {/* Floating chatbot — visible on every page */}
      <ChatBot />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}
