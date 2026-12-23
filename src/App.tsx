import { BrowserRouter, Routes, Route } from 'react-router'
import Home from './pages/Home'
import Login from './pages/Login'
import UpdatePrompt from './components/UpdatePrompt'
import PendingSync from './components/PendingSync'

export default function App() {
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