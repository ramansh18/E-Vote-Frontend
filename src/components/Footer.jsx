import { Link } from "react-router-dom";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0c0e10]/80 backdrop-blur-md w-full pt-24 pb-12 px-8 mt-auto border-t border-white/5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-7xl mx-auto">
        <div className="space-y-6">
          <div className="text-xl font-black text-white font-headline">E-VOTE</div>
          <p className="text-slate-500 font-body font-light text-sm max-w-xs">
            Redefining democratic infrastructure through spatial materiality and cryptographic truth.
          </p>
          <div className="text-[#61D4C2] font-label uppercase text-[10px] tracking-widest">
            © {currentYear} E-VOTE Spatial Protocol
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8">
          <div className="flex flex-col gap-4">
            <span className="font-label uppercase text-[10px] tracking-widest text-white/40 mb-2">Protocol</span>
            <Link className="text-slate-500 hover:text-[#61D4C2] transition-colors font-body font-light" to="/security">Security</Link>
            <Link className="text-slate-500 hover:text-[#61D4C2] transition-colors font-body font-light" to="/whitepaper">Whitepaper</Link>
            <Link className="text-slate-500 hover:text-[#61D4C2] transition-colors font-body font-light" to="/governance">Governance</Link>
          </div>
          <div className="flex flex-col gap-4">
            <span className="font-label uppercase text-[10px] tracking-widest text-white/40 mb-2">Support</span>
            <Link className="text-slate-500 hover:text-[#61D4C2] transition-colors font-body font-light" to="/privacy">Privacy</Link>
            <Link className="text-slate-500 hover:text-[#61D4C2] transition-colors font-body font-light" to="/terms">Terms</Link>
            <Link className="text-slate-500 hover:text-[#61D4C2] transition-colors font-body font-light" to="/contact">Contact</Link>
          </div>
        </div>
        <div className="flex flex-col items-start md:items-end gap-6">
          <div className="font-label uppercase text-[10px] tracking-widest text-white/40">Status</div>
          <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 px-4 py-2 rounded-full">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
            <span className="text-primary font-label text-[10px] tracking-widest uppercase font-bold">Mainnet Active</span>
          </div>
          <div className="flex gap-4 mt-4">
            <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-xl">share</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-xl">database</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
