import { Link, useLocation } from "react-router-dom";
import { Moon, Sun, Menu, X, Camera } from "lucide-react";
import { Button } from "./ui/button";
import { useTheme } from "./ThemeProvider";
import { useState } from "react";

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const navLinks = [
    { to: "/", label: "Overview" },
    { to: "/scanner", label: "Scanner" },
    { to: "/translation", label: "Translator" },
    { to: "/learn-more", label: "How it Works" },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 text-foreground hover:opacity-85 transition-opacity"
          >
            <img
              src="/1000161394.png"
              alt="Lipi Malayalam OCR"
              className="w-7 h-7 rounded-md object-contain border border-border bg-card"
            />
            <span className="font-semibold text-base tracking-tight flex items-baseline gap-1.5">
              <span className="font-malayalam font-bold text-primary">മലയാളം</span>
              <span>OCR</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>

            <Button asChild size="sm" className="hidden sm:inline-flex h-8 px-3 text-xs font-medium gap-1.5">
              <Link to="/scanner">
                <Camera className="w-3.5 h-3.5" />
                Scan Document
              </Link>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle menu"
              className="md:hidden h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-background border-b border-border px-4 py-3 space-y-2">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <Button asChild size="sm" className="w-full h-9 text-xs font-medium gap-1.5">
            <Link to="/scanner" onClick={() => setMobileMenuOpen(false)}>
              <Camera className="w-3.5 h-3.5" />
              Scan Document
            </Link>
          </Button>
        </div>
      )}
    </header>
  );
}
