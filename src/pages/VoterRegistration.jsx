import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useSelector } from "react-redux"
import axios from "axios"

const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontSize: 'inherit' }}>
    {name}
  </span>
)

export default function VoterRegistration() {
  const [userData, setUserData] = useState({ name: "", age: "", gender: "" })
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [showEditButton, setShowEditButton] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" })

  const token = useSelector((state) => state.auth.token)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setUserData(res.data)
      } catch (err) {
        setSnackbar({
          open: true,
          message: "Failed to load user data",
          severity: "error",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [token])

  const hasEmptyFields = () => {
    return !userData.name || !userData.age || !userData.gender
  }

  const handleRegister = async () => {
    if (!isConfirmed) {
      setSnackbar({
        open: true,
        message: "Please confirm that your details are correct",
        severity: "warning",
      })
      return
    }

    if (hasEmptyFields()) {
      setShowEditButton(true)
      setSnackbar({
        open: true,
        message: "Please complete all required fields before registering",
        severity: "warning",
      })
      return
    }

    setRegistering(true)
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/voter/register`,
        {
          name: userData.name,
          age: userData.age,
          gender: userData.gender,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      )
      
      if (res.data.message === "Voter is already registered") {
        setSnackbar({
          open: true,
          message: "You are already registered as a voter.",
          severity: "warning",
        })
      } else {
        setSnackbar({
          open: true,
          message: res.data.message,
          severity: "success",
        })
        // Redirect after successful registration
        setTimeout(() => {
          navigate("/elections")
        }, 2000)
      }
    } catch (err) {
      const errorMessage = err.response.data.message || "Error message"
      console.log(err.response.data.message)
      setSnackbar({
        open: true,
        message: errorMessage,
        severity: "error",
      })
    } finally {
      setRegistering(false)
    }
  }

  const handleGoToProfile = () => {
    navigate("/profile")
  }

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false })
  }

  const getGenderDisplayValue = (gender) => {
    const genderMap = {
      male: "Male",
      female: "Female",
      other: "Other",
      "prefer-not-to-say": "Prefer not to say",
    }
    return genderMap[gender] || ""
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center relative overflow-hidden">
        <div className="noise-overlay" />
        <div className="radial-orb-tl" />
        <div className="radial-orb-br" />
        <div className="text-center relative z-10 transition-all duration-1000 animate-pulse">
          <div className="w-24 h-24 mx-auto mb-8 polished-resin rounded-[32px] flex items-center justify-center shadow-2xl animate-spin-slow">
            <Icon name="how_to_vote" className="text-on-primary text-5xl" />
          </div>
          <h2 className="text-xl font-label text-primary tracking-[0.2em] uppercase font-bold">
            Verifying Identity...
          </h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface relative overflow-hidden font-body selection:bg-primary/30">
      {/* Background Decor */}
      <div className="noise-overlay" />
      <div className="radial-orb-tl" />
      <div className="radial-orb-br" />
      <div className="particle-field">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="particle w-1 h-1"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDuration: `${10 + Math.random() * 15}s`,
              animationDelay: `${-Math.random() * 15}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-12">
        {/* Header Section */}
        <header className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-6">
            <button 
              onClick={() => navigate("/profile")}
              className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all text-on-surface-variant group"
            >
              <Icon name="arrow_back" className="group-hover:-translate-x-1 transition-transform" />
            </button>
            <div className="w-10 h-10 polished-resin rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
              <Icon name="how_to_vote" className="text-on-primary text-2xl" />
            </div>
            <span className="font-label text-primary tracking-widest text-sm font-bold uppercase">
              Eligibility Activation
            </span>
          </div>
          <h1 className="text-5xl font-headline font-extrabold tracking-tighter mb-4">
            Activate Your <span className="text-gradient">Voter Vector</span>
          </h1>
          <p className="text-on-surface-variant max-w-lg mx-auto text-lg opacity-80 leading-relaxed">
            Finalize your registration to participate in the upcoming decentralized governance cycles.
          </p>
        </header>

        {/* Main Interface */}
        <div className="ceramic-card w-full max-w-xl rounded-[40px] overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20" />
          
          <div className="p-8 md:p-10">
            <div className="space-y-10">
              {/* Identity verification block */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-label text-xs tracking-[0.2em] font-black uppercase text-on-surface-variant opacity-60">
                    Sovereign Credentials
                  </h3>
                  {hasEmptyFields() && (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-secondary/10 text-secondary border border-secondary/20 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      <Icon name="warning" className="text-[14px]" /> Incomplete
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Name Display */}
                  <div className="flex items-center justify-between p-5 bg-surface-container-highest/30 rounded-2xl border border-white/5 group transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <Icon name="person" />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-widest text-on-surface-variant opacity-60 font-bold mb-0.5">Full Name</div>
                        <div className={`font-headline font-bold text-lg ${!userData.name ? 'text-secondary/60 italic' : ''}`}>
                          {userData.name || "Required"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Age Display */}
                  <div className="flex items-center justify-between p-5 bg-surface-container-highest/30 rounded-2xl border border-white/5 group transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <Icon name="cake" />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-widest text-on-surface-variant opacity-60 font-bold mb-0.5">Calculated Age</div>
                        <div className={`font-label font-bold text-lg ${!userData.age ? 'text-secondary/60 italic' : ''}`}>
                          {userData.age || "Required"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Gender Display */}
                  <div className="flex items-center justify-between p-5 bg-surface-container-highest/30 rounded-2xl border border-white/5 group transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <Icon name="wc" />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-widest text-on-surface-variant opacity-60 font-bold mb-0.5">Gender Spectrum</div>
                        <div className={`font-headline font-bold text-lg ${!userData.gender ? 'text-secondary/60 italic' : ''}`}>
                          {getGenderDisplayValue(userData.gender) || "Required"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {hasEmptyFields() && (
                  <button 
                    onClick={handleGoToProfile}
                    className="w-full flex items-center justify-center gap-3 p-4 bg-secondary/5 border border-secondary/20 rounded-2xl text-secondary font-label text-xs font-bold uppercase tracking-widest hover:bg-secondary/10 transition-all group"
                  >
                    <Icon name="edit" className="text-sm group-hover:rotate-12 transition-transform" />
                    Complete Profile to Continue
                  </button>
                )}
              </div>

              {/* Declaration Checkbox */}
              <div className={`p-6 bg-surface-container-low rounded-3xl border transition-all duration-500 ${isConfirmed ? 'border-primary/30 ring-4 ring-primary/5' : 'border-white/5'}`}>
                <label className="flex items-start gap-4 cursor-pointer select-none">
                  <div className="relative mt-1">
                    <input 
                      type="checkbox" 
                      className="peer sr-only"
                      checked={isConfirmed}
                      onChange={(e) => setIsConfirmed(e.target.checked)}
                    />
                    <div className="w-6 h-6 border-2 border-white/20 rounded-lg peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center">
                      <Icon name="check" className="text-on-primary text-lg opacity-0 peer-checked:opacity-100 scale-50 peer-checked:scale-100 transition-all transition-delay-100" />
                    </div>
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-sm mb-1">Confirmation of Integrity</h4>
                    <p className="text-xs text-on-surface-variant opacity-60 leading-relaxed">
                      I solemnly attest that the provided identity data is accurate and belongs to my sovereign entity. I understand that registration is permanent for the current cycle.
                    </p>
                  </div>
                </label>
              </div>

              {/* Action Button */}
              <button
                fullWidth
                onClick={handleRegister}
                disabled={!isConfirmed || registering || hasEmptyFields()}
                className="w-full polished-resin py-5 rounded-[24px] font-label text-sm font-black uppercase tracking-[0.2em] text-on-primary shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 disabled:scale-100 flex items-center justify-center gap-3"
              >
                {registering ? (
                   <>
                    <div className="w-5 h-5 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin" />
                    <span>SEALING REGISTRATION...</span>
                   </>
                ) : (
                  <>
                    <Icon name="verified_user" className="text-xl" />
                    <span>FINALIZE ACTIVATION</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Help Tip */}
        <div className="mt-12 flex items-center gap-4 text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity">
          <Icon name="shield" fontSize="small" />
          <span className="font-label text-[10px] tracking-widest uppercase font-bold">
            Encrypted with 256-bit Spatial Governance Protocol
          </span>
        </div>
      </div>

      {/* Snackbar / Notifications */}
      {snackbar.open && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] animate-bounce-in">
          <div className={`ceramic-card px-8 py-4 rounded-[20px] flex items-center gap-4 shadow-2xl border ${
            snackbar.severity === 'error' ? 'border-secondary/20 bg-secondary/10' : 'border-primary/20 bg-primary/10'
          }`}>
            <Icon name={snackbar.severity === 'error' ? 'error' : 'check_circle'} className={snackbar.severity === 'error' ? 'text-secondary' : 'text-primary'} />
            <span className="font-label text-xs font-bold uppercase tracking-[0.1em]">{snackbar.message}</span>
            <button onClick={handleCloseSnackbar}>
              <Icon name="close" className="text-sm opacity-50 hover:opacity-100" />
            </button>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="max-w-xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col justify-center items-center gap-6 relative z-10 opacity-30">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 polished-resin rounded-md" />
          <span className="font-label text-[9px] tracking-[0.3em] font-black uppercase">
            E-Vote Decentrallized Node
          </span>
        </div>
      </footer>
    </div>
  )
}
