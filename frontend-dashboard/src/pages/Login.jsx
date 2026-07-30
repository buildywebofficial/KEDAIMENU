import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  
  // Alat untuk pindah URL setelah login sukses
  const navigate = useNavigate() 

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (data.status === 'success') {
        // Simpan token ke brankas browser
        localStorage.setItem('token', data.data.token)
        
        // Simpan data user (TERMASUK store_id) ke brankas browser
        localStorage.setItem('user', JSON.stringify(data.data.user))
        
        // Sukses? Langsung lempar ke halaman dashboard!
        navigate('/dashboard')
      } else {
        setError(data.message)
      }
    } catch (err) {
      setError('Gagal terhubung ke server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="bg-charcoal-light p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-800">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-pastel-primary">KedaiMenu</h1>
          <p className="text-gray-400 mt-2">Dashboard Owner</p>
        </div>
        
        {/* Area Notifikasi Error */}
        {error && (
          <div className="mb-6 p-3 bg-red-900/30 border border-red-800 rounded-lg text-red-400 text-sm text-center">
            {error}
          </div>
        )}
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-pastel-primary transition-colors"
              placeholder="owner@kedai.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-charcoal border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-pastel-primary transition-colors"
              placeholder="••••••••"
              required
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-pastel-primary text-charcoal-dark font-bold py-3 px-4 rounded-lg hover:bg-opacity-90 transition-all disabled:opacity-50"
          >
            {loading ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  )
}