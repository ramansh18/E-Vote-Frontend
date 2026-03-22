"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { Link } from "react-router-dom"
import LogoutButton from "./LogoutButton.jsx"
import { useDispatch, useSelector } from "react-redux"
import { setLoginSuccess, setLogout } from "../redux/authSlice"
import NotificationDropdown from "./NotificationDropdown.jsx"

const Header = () => {
  const dispatch = useDispatch()
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn)
  const isAdmin = useSelector((state) => state.auth.isAdmin)
  const userInfo = useSelector((state) => state.auth.user) // Assuming user info is in state

  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const menuRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const checkLoginStatus = () => {
      const token = localStorage.getItem("authToken")
      const isAdmin = localStorage.getItem("isAdmin") === "true"

      if (token) {
        dispatch(
          setLoginSuccess({
            isLoggedIn: true,
            token,
            isAdmin,
          }),
        )
      } else {
        dispatch(setLogout())
      }
    }

    checkLoginStatus()
    window.addEventListener("storage", checkLoginStatus)
    return () => window.removeEventListener("storage", checkLoginStatus)
  }, [dispatch])

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const navigationItems = [
    {
      label: "Home",
      path: "/",
      show: !isLoggedIn,
    },
    {
      label: "About Us",
      path: "/about",
      show: true,
    },
    {
      label: "Contact",
      path: "/contact",
      show: true,
    },
    {
      label: "Elections",
      path: "/elections",
      show: isLoggedIn && !isAdmin,
    },
    {
      label: "Dashboard",
      path: "/dashboard",
      show: isLoggedIn && !isAdmin,
    },
    {
      label: "Admin Dashboard",
      path: "/admin/dashboard",
      show: isLoggedIn && isAdmin,
    },
  ]

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 px-8 py-4 transition-all duration-300 ${scrolled ? "bg-slate-900/40 backdrop-blur-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.2)]" : "bg-transparent"}`}>
        <div className="flex justify-between items-center max-w-[1440px] mx-auto w-full">
          {/* Logo Section */}
          <Link to="/" className="text-2xl font-bold tracking-tighter text-white flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary via-primary-container to-secondary flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-6">
              <span className="material-symbols-outlined text-on-primary-fixed text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>hive</span>
            </div>
            <span className="font-headline font-extrabold tracking-tighter">E-VOTE</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-10">
            {navigationItems.filter(item => item.show).map(item => (
              <Link 
                key={item.path} 
                to={item.path}
                className="text-slate-400 font-medium hover:text-white transition-colors font-label uppercase text-[10px] tracking-widest"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* User Section */}
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <div className="flex items-center gap-4 relative" ref={menuRef}>
                {isLoggedIn && !isAdmin && <NotificationDropdown />}
                
                <button 
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="w-10 h-10 rounded-full border-2 border-primary/20 overflow-hidden transition-transform hover:scale-105 active:scale-95"
                >
                  <img 
                    src={userInfo?.profilePic || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                </button>

                {/* Dropdown Menu */}
                {menuOpen && (
                  <div className="absolute top-12 right-0 w-64 ceramic-card bg-surface-container-low/90 rounded-2xl p-4 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/5">
                       <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary"></div>
                       <div>
                         <div className="text-white font-bold text-sm">Welcome Back</div>
                         <div className="text-primary font-label text-[10px] uppercase tracking-wider">{isAdmin ? "Admin Protocol" : "Voter Identity"}</div>
                       </div>
                    </div>
                    <Link 
                      to="/profile" 
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors text-sm mb-1"
                    >
                      <span className="material-symbols-outlined text-lg">person</span>
                      Profile
                    </Link>
                    <div className="pt-2 border-t border-white/5">
                      <LogoutButton />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-slate-400 hover:text-white font-label uppercase text-[10px] tracking-widest transition-colors">
                  Login
                </Link>
                <Link to="/register" className="polished-resin px-6 py-2 rounded-full text-on-primary-fixed font-headline font-bold text-sm hover:shadow-[0_0_20px_rgba(127,241,222,0.3)] transition-all active:scale-95">
                  Sign Up
                </Link>
              </div>
            )}
            
            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 text-slate-400 hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-slate-900/95 backdrop-blur-xl p-8 border-b border-white/5 animate-in slide-in-from-top duration-300">
            <div className="flex flex-col gap-6">
              {navigationItems.filter(item => item.show).map(item => (
                <Link 
                  key={item.path} 
                  to={item.path}
                   onClick={() => setMobileMenuOpen(false)}
                  className="text-slate-400 font-medium hover:text-white transition-colors font-label uppercase text-xs tracking-widest"
                >
                  {item.label}
                </Link>
              ))}
              {!isLoggedIn && (
                 <div className="flex flex-col gap-4 pt-4 border-t border-white/5">
                   <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center text-slate-400 hover:text-white font-label uppercase text-xs tracking-widest">Login</Link>
                   <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="polished-resin text-center px-6 py-4 rounded-xl text-on-primary-fixed font-headline font-bold">Sign Up</Link>
                 </div>
              )}
            </div>
          </div>
        )}
      </nav>
      {/* Spacer */}
      <div className="h-20"></div>
    </>
  )
}

export default Header
