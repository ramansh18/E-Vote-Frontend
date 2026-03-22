import { useState } from "react"
import axios from "axios"
import { useNavigate, Link } from "react-router-dom"

function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/auth/request-reset`, { email })
      setEmailSent(true)
    } catch (error) {
      setError(error.response?.data?.message || "Failed to initiate recovery protocol.")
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
        
        {!emailSent ? (
          <>
            {/* Header */}
            <div className="text-center space-y-3 w-full">
              <button 
                onClick={() => navigate("/login")}
                className="flex items-center gap-2 text-primary font-label text-[10px] uppercase tracking-widest hover:text-white transition-colors mb-8 mx-auto"
              >
                <span className="material-symbols-outlined text-sm">arrow_back</span>
                Back to Protocol
              </button>
              
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>lock_reset</span>
              </div>
              <h1 className="font-headline font-extrabold text-4xl text-white tracking-tight text-center">Recover Identity</h1>
              <p className="text-slate-500 font-light text-sm tracking-wide text-center">Submit your mail to receive a recovery hash.</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="w-full p-4 rounded-xl bg-red-400/10 border border-red-400/20 text-red-400 text-xs font-label uppercase tracking-widest text-center animate-shake">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="w-full space-y-8">
              <div className="space-y-2">
                <label className="font-label text-[10px] uppercase tracking-[0.2em] text-slate-500 ml-1">Identity Mail</label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 text-xl transition-colors group-focus-within:text-primary">mail</span>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="identity@evote.protocol"
                    required
                    className="w-full bg-[#111315] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-primary/50 transition-all focus:shadow-[0_0_20px_rgba(127,241,222,0.1)]"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full polished-resin py-5 rounded-2xl text-on-primary-fixed font-headline font-bold text-lg hover:shadow-[0_0_30px_rgba(127,241,222,0.3)] transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:grayscale"
              >
                {loading ? "Transmitting..." : "Generate recovery Link"}
              </button>
            </form>
          </>
        ) : (
          /* Success State */
          <div className="text-center space-y-8 animate-in fade-in zoom-in duration-500 w-full">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6 border border-primary/30 relative">
              <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <div className="absolute inset-0 rounded-full border border-primary animate-ping opacity-20"></div>
            </div>
            
            <div className="space-y-4">
              <h2 className="font-headline font-extrabold text-3xl text-white tracking-tight">Protocol Hash Sent</h2>
              <p className="text-slate-500 font-light text-sm leading-relaxed">
                Check <span className="text-primary font-medium">{email}</span> for your secure recovery link.
              </p>
            </div>

            <div className="pt-4 space-y-4">
              <button 
                onClick={() => navigate("/login")}
                className="w-full polished-resin py-5 rounded-2xl text-on-primary-fixed font-headline font-bold text-lg"
              >
                Return to Entry
              </button>
              <button 
                onClick={() => setEmailSent(false)}
                className="text-slate-500 font-label text-[10px] uppercase tracking-[0.2em] hover:text-white transition-colors"
              >
                Didn't receive hash? Try again
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center pt-2">
          <p className="text-slate-500 text-xs font-light tracking-wide">
            Remember access? <Link to="/login" className="text-primary font-bold hover:underline">Entry Point</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
