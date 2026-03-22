import { useState } from "react"
import axios from "axios"
import { useNavigate, Link } from "react-router-dom"

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/auth/register`, formData)
      
      // After successful OTP sent, navigate to OTP verification page
      setTimeout(() => {
        navigate("/verify-otp", {
          state: { email: formData.email, name: formData.name, password: formData.password, phone: formData.phone },
        })
      }, 1000)
    } catch (error) {
      setError(error.response?.data?.message || "Protocol registration failed.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-8 relative overflow-hidden font-body bg-[#0c0e10]">
      {/* Background Elements */}
      <div className="noise-overlay"></div>
      <div className="radial-orb-tl opacity-50"></div>
      <div className="radial-orb-br opacity-50"></div>
      
      <div className="ceramic-card w-full max-w-[540px] p-12 rounded-[40px] relative z-10 flex flex-col gap-10 shadow-[0_40px_100px_rgba(0,0,0,0.4)]">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>person_add</span>
          </div>
          <h1 className="font-headline font-extrabold text-4xl text-white tracking-tight">Register Identity</h1>
          <p className="text-slate-500 font-light text-sm tracking-wide">Initialize your node in the democratic protocol.</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="w-full p-4 rounded-xl bg-red-400/10 border border-red-400/20 text-red-400 text-xs font-label uppercase tracking-widest text-center animate-shake">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="font-label text-[10px] uppercase tracking-[0.2em] text-slate-500 ml-1">Full Name</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 text-xl transition-colors group-focus-within:text-primary">person</span>
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Identity Name"
                required
                className="w-full bg-[#111315] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-primary/50 transition-all focus:shadow-[0_0_20px_rgba(127,241,222,0.1)]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-label text-[10px] uppercase tracking-[0.2em] text-slate-500 ml-1">Identity Mail</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 text-xl transition-colors group-focus-within:text-primary">mail</span>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="mail@evote.protocol"
                required
                className="w-full bg-[#111315] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-primary/50 transition-all focus:shadow-[0_0_20px_rgba(127,241,222,0.1)]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-label text-[10px] uppercase tracking-[0.2em] text-slate-500 ml-1">Phone String</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 text-xl transition-colors group-focus-within:text-primary">call</span>
              <input 
                type="tel" 
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 000 000 000"
                required
                className="w-full bg-[#111315] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-primary/50 transition-all focus:shadow-[0_0_20px_rgba(127,241,222,0.1)]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-label text-[10px] uppercase tracking-[0.2em] text-slate-500 ml-1">Secure Key</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 text-xl transition-colors group-focus-within:text-primary">lock</span>
              <input 
                type={showPassword ? "text" : "password"} 
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••••••"
                required
                className="w-full bg-[#111315] border border-white/5 rounded-2xl py-4 pl-12 pr-12 text-white placeholder:text-slate-700 focus:outline-none focus:border-primary/50 transition-all focus:shadow-[0_0_20px_rgba(127,241,222,0.1)]"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-lg">{showPassword ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-2 pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="w-full polished-resin py-5 rounded-2xl text-on-primary-fixed font-headline font-bold text-lg hover:shadow-[0_0_30px_rgba(127,241,222,0.3)] transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:grayscale"
            >
              {loading ? "Initializing..." : "Register protocol node"}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="text-center">
          <p className="text-slate-500 text-xs font-light tracking-wide">
            Already verified? <Link to="/login" className="text-primary font-bold hover:underline">Entry Point</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
