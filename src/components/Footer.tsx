const Footer = () => (
  <footer className="px-5 md:px-10 py-8 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
    <div className="flex items-center gap-2.5">
      <span className="w-1.5 h-1.5 bg-red-accent" />
      <span className="font-mono-label text-[11px] tracking-[2px] text-muted/40 uppercase">
        TRAIDUPP
      </span>
    </div>
    <p className="font-mono-label text-[10px] text-muted/40 leading-relaxed">
      Data: Eurostat · McKinsey · BCG · Deloitte · RAND Corporation — 2024–2026
    </p>
  </footer>
);

export default Footer;
