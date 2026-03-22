import { useState, useEffect } from "react"
import axios from "axios"
import { useLocation, useNavigate, Link } from "react-router-dom"
import OTPInput from "./OTPInput"

function VerifyOTP() {
  const navigate = useNavigate()
  const location = useLocation()

  const { name, email, password, phone } = location.state || {}

  const [formData, setFormData] = useState({
    name: name || "",
    email: email || "",
    otp: "",
    password: password || "",
    phone: phone || "",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [timer, setTimer] = useState(60)

  useEffect(() => {
    setTimer(60)
    const interval = setInterval(() => {
      setTimer((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(interval)
          return 0
        }
        return prevTime - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (formData.otp.length !== 6) return
    
    setLoading(true)
    setError("")
    setSuccess("")
    
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/auth/verify-otp`, formData)
      setSuccess("Node verification successful. Redirecting to entry point...")
      setTimeout(() => navigate("/login"), 1500)
    } catch (error) {
      setError(error.response?.data?.message || "OTP verification failed")
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    try {
      setLoading(true)
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/auth/resend-otp`, { email: formData.email })
      setSuccess("New verification hash transmitted.")
      setTimer(60)
    } catch (error) {
      setError(error.response?.data?.message || "Failed to resend hash")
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
      
      <div className="ceramic-card w-full max-w-[480px] p-12 rounded-[40px] relative z-10 flex flex-col items-center gap-10 shadow-[0_40px_100px_rgba(0,0,0,0.4)]">
        
        {/* Header */}
        <div className="text-center space-y-3 w-full">
          <button 
            onClick={() => navigate("/register")}
            className="flex items-center gap-2 text-primary font-label text-[10px] uppercase tracking-widest hover:text-white transition-colors mb-8 mx-auto"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Back to Registry
          </button>
          
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
          </div>
          <h1 className="font-headline font-extrabold text-4xl text-white tracking-tight text-center">Verify Node</h1>
          <p className="text-slate-500 font-light text-sm tracking-wide text-center">
            Enter the 6-digit pulse sent to <br/>
            <span className="text-primary font-medium">{formData.email}</span>
          </p>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="w-full p-4 rounded-xl bg-red-400/10 border border-red-400/20 text-red-400 text-xs font-label uppercase tracking-widest text-center animate-shake">
            {error}
          </div>
        )}
        {success && (
          <div className="w-full p-4 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-label uppercase tracking-widest text-center">
            {success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-8">
          <OTPInput value={formData.otp} onChange={(otp) => setFormData({ ...formData, otp })} autoFocus />

          <div className="text-center">
            <p className={`font-label text-[10px] uppercase tracking-widest ${timer > 0 ? 'text-slate-500' : 'text-red-400'}`}>
              {timer > 0 ? (
                <>Protocol window closing in <span className="text-primary font-bold">{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, "0")}</span></>
              ) : (
                "Verification window expired"
              )}
            </p>
          </div>

          <button 
            type="submit" 
            disabled={loading || formData.otp.length !== 6}
            className="w-full polished-resin py-5 rounded-2xl text-on-primary-fixed font-headline font-bold text-lg hover:shadow-[0_0_30px_rgba(127,241,222,0.3)] transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:grayscale"
          >
            {loading ? "Verifying Pulse..." : "Validate Node"}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={loading || timer > 0}
              className={`font-label text-[10px] uppercase tracking-[0.2em] transition-colors ${timer === 0 ? 'text-primary hover:text-white underline underline-offset-4' : 'text-slate-700'}`}
            >
              {timer === 0 ? "Transmit new pulse" : `Pulse cooldown: ${timer}s`}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="text-center pt-2 border-t border-white/5 w-full">
          <p className="text-slate-600 text-[10px] font-label uppercase tracking-widest leading-relaxed">
            Identity extraction is persistent. <br/>
            Encryption strength: 256-bit AES
          </p>
        </div>
      </div>
    </div>
  )
}

export default VerifyOTP
