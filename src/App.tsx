import { BrowserRouter, Routes, Route } from 'react-router'
import Home from './pages/Home'
import Login from './pages/Login'
import UpdatePrompt from './components/UpdatePrompt'
import PendingSync from './components/PendingSync'
import { useEffect } from 'react'
import { syncPendingAds } from './lib/sync'

export default function App() {
    useEffect(() => {
    syncPendingAds() // on app start
    window.addEventListener('online', syncPendingAds) // on reconnect
    return () => window.removeEventListener('online', syncPendingAds)
  }, [])
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <UpdatePrompt />
      <PendingSync />
    </BrowserRouter>
  )
}