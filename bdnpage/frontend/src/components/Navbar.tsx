import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Search } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const primaryLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/#services" },
  { label: "Packages", to: "/#packages" },
  { label: "Projects", to: "/projects" },
  { label: "Careers", to: "/careers" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isActive = (to: string) => {
    if (to.includes("#")) return false;
    return to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
  };

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <div className="nav-inner container">
        <Link to="/" className="nav-brand" aria-label="BDN home">
          <Logo />
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {primaryLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`nav-link ${isActive(link.to) ? "is-active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <ThemeToggle />
          <Link to="/search" className="nav-search" aria-label="Search" style={{ display: "inline-flex", alignItems: "center", padding: "8px" }}>
            <Search size={18} />
          </Link>
          <Link to="/#contact" className="btn btn-primary btn-sm nav-cta">
            Let&apos;s talk
            <ArrowUpRight size={16} strokeWidth={2.4} />
          </Link>
          <button
            type="button"
            className={`nav-toggle ${open ? "is-open" : ""}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="nav-toggle-bar nav-toggle-bar--top" />
            <span className="nav-toggle-bar nav-toggle-bar--mid" />
            <span className="nav-toggle-bar nav-toggle-bar--bottom" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={reduced ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile primary">
              {primaryLinks.map((link, index) => (
                <motion.div
                  key={link.label}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * index, duration: 0.3 }}
                >
                  <Link to={link.to} className="mobile-link">
                    <span className="mobile-index">0{index + 1}</span>
                    {link.label}
                    <ArrowUpRight size={18} />
                  </Link>
                </motion.div>
              ))}
            </nav>
            <Link to="/#contact" className="btn btn-primary mobile-cta">
              Start a project
              <ArrowUpRight size={18} />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
