import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MenuPage from './pages/MenuPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 
          Jika user mengakses dari subdomain (lokabrew.kedaimenu.pro), 
          path utamanya adalah "/". Maka kita load MenuPage.
        */}
        <Route path="/" element={<MenuPage />} />
        
        {/*
          Untuk development lokal yang tidak menggunakan subdomain,
          bisa fallback ke path /:storeId
        */}
        <Route path="/:storeId" element={<MenuPage />} />
        
      </Routes>
    </BrowserRouter>
  )
}

export default App