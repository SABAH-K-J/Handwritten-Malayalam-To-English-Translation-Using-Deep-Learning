import { Link, NavLink, useLocation } from "react-router-dom";
import { CircleHelp, Languages, Moon, ScanLine, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const { pathname } = useLocation();
  const dark = theme === "dark";
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center px-3 sm:px-8 lg:px-12">
        <Link to="/" className="flex items-center gap-1.5 lipi-brand">
          <img src="/lipi.svg" alt="" width="33" height="33" />
          Lipi
        </Link>
        <nav aria-label="Tools" className="ml-auto flex h-full gap-3 text-[13px] font-semibold sm:absolute sm:left-1/2 sm:-translate-x-1/2 sm:gap-1 sm:text-sm">
          <NavLink to="/scanner" className={`tool-link ${pathname === "/" ? "active" : ""}`}>
            <ScanLine />Scanner
          </NavLink>
          <NavLink to="/translation" className="tool-link"><Languages />Translator</NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-1 text-muted-foreground sm:gap-5">
          <Link to="/learn-more" aria-label="How it works" className="flex items-center gap-2 text-sm font-medium hover:text-foreground">
            <CircleHelp size={18} /><span className="hidden sm:inline">How it works</span>
          </Link>
          <button aria-label={dark ? "Use light mode" : "Use dark mode"}
            onClick={() => setTheme(dark ? "light" : "dark")}
            className="rounded-full p-2 hover:bg-secondary hover:text-foreground sm:border">
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </div>
    </header>
  );
}
