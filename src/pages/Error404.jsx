import { useNavigate } from "react-router-dom"

const Error404 = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center p-8 relative overflow-hidden font-body bg-[#0c0e10]">
      {/* Background Elements */}
      <div className="noise-overlay"></div>
      <div className="radial-orb-tl opacity-60 scale-150"></div>
      <div className="radial-orb-br opacity-60 scale-150"></div>
      
      <div className="relative z-10 flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-700">
        <div className="relative">
          <h1 className="font-headline font-extrabold text-[12rem] md:text-[18rem] text-transparent bg-clip-text bg-gradient-to-b from-white/20 to-transparent leading-none select-none tracking-tighter">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center translate-y-8 md:translate-y-12">
            <div className="ceramic-card px-10 py-4 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-2xl">
              <p className="font-headline font-bold text-2xl md:text-3xl text-white whitespace-nowrap">EXTRACTED FROM PROTOCOL</p>
            </div>
          </div>
        </div>

        <div className="max-w-md text-center space-y-8 pt-12">
          <p className="text-slate-400 font-light text-lg leading-relaxed">
            The coordinates you've requested do not exist within the democratic matrix. Your session has drifted beyond the defined parameters.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => navigate("/")}
              className="polished-resin px-10 py-5 rounded-2xl text-on-primary-fixed font-headline font-bold text-lg hover:shadow-[0_0_40px_rgba(127,241,222,0.4)] transition-all active:scale-95 flex items-center justify-center gap-2 group"
            >
              <span className="material-symbols-outlined transition-transform group-hover:-translate-x-1">home</span>
              Return Home
            </button>
            <button 
              onClick={() => navigate(-1)}
              className="px-10 py-5 rounded-2xl bg-white/5 border border-white/10 text-white font-headline font-bold text-lg hover:bg-white/10 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined">undo</span>
              Previous State
            </button>
          </div>
        </div>
      </div>

      {/* Footer Decoration */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-center opacity-30 select-none pointer-events-none">
        <p className="font-label text-xs uppercase tracking-[1em] text-slate-500">Error_Code: 0xNULL_INDEX</p>
      </div>
    </div>
  )
}

export default Error404
