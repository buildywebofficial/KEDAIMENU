import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MenuPage from './pages/MenuPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 
          Ini adalah kunci utamanya: "/:storeId"
          Tanda titik dua (:) berarti ini adalah parameter dinamis.
          Jika user membuka /1, /2, atau /kopi-senja, nilainya akan 
          ditangkap oleh useParams() di dalam MenuPage.jsx 
        */}
        <Route path="/:storeId" element={<MenuPage />} />
        
        {/* 
          Rute fallback ("/") jika user hanya membuka localhost:5174 tanpa ID.
          Arahkan mereka untuk scan QR Code. 
        */}
        <Route path="/" element={
          <div className="min-h-screen bg-[#121212] flex items-center justify-center p-6 text-center">
            <div className="bg-[#1e1e1e] p-8 rounded-3xl border border-gray-800 shadow-2xl">
              <div className="text-4xl mb-4">📱</div>
              <h1 className="text-xl font-bold text-gray-200 mb-2">Selamat Datang di KedaiMenu</h1>
              <p className="text-gray-400 text-sm">
                Silakan <span className="text-pastel-primary font-bold">Scan QR Code</span> di meja Anda untuk melihat menu dan memesan.
              </p>
            </div>
          </div>
        } />
        
      </Routes>
    </BrowserRouter>
  )
}

export default App