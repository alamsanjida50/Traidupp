import { useNavigate } from "react-router-dom";
import traiduppIcon from "@/assets/traidupp-icon.png.asset.json";

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-5 md:px-10 backdrop-blur-md bg-background/80 border-b border-border">
      <div className="flex items-center gap-2.5">
        <img src={traiduppIcon.url} alt="Traidupp" className="w-7 h-7" />
        <span className="w-2 h-2 bg-red-accent animate-breathe" />
        <span className="font-mono-label text-xs tracking-[2.5px] text-cream uppercase font-semibold">
          TRAIDUPP
        </span>
      </div>
      <div className="flex items-center gap-6">
        <button
          onClick={() => navigate("/assess")}
          className="bg-red-accent text-primary-foreground font-mono-label text-xs tracking-wide px-4 py-2 hover:brightness-110 transition-all"
        >
          Free Assessment
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
