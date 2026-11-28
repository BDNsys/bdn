import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Facebook,
  Instagram,
  Linkedin,
  Loader2,
  Twitter,
  Youtube,
} from "lucide-react";
import { api } from "../lib/api";
import { Logo } from "./Logo";

const socials = [
  { label: "Facebook", href: "https://facebook.com", Icon: Facebook },
  { label: "Twitter", href: "https://twitter.com", Icon: Twitter },
  { label: "Instagram", href: "https://instagram.com", Icon: Instagram },
  { label: "LinkedIn", href: "https://linkedin.com", Icon: Linkedin },
  { label: "YouTube", href: "https://youtube.com", Icon: Youtube },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const subscribe = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "loading") return;
    setState("loading");
    setMessage("");
    try {
      const response = await api.subscribe(email.trim());
      setState("done");
      setMessage(response.message);
      setEmail("");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Subscription failed.");
    }
  };

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="footer-logo-chip">
            <Logo />
          </span>
          <p>
            A digital studio in Addis Ababa building brands, websites and
            campaigns that earn attention and keep it.
          </p>
          <div className="footer-socials">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="social-btn"
                aria-label={label}
              >
                <Icon size={17} strokeWidth={1.8} />
              </a>
            ))}
          </div>
        </div>

        <div className="footer-col">
          <h3>Explore</h3>
          <ul>
            <li><Link to="/about">About us</Link></li>
            <li><Link to="/#services">Services</Link></li>
            <li><Link to="/#packages">Packages</Link></li>
            <li><Link to="/projects">Projects</Link></li>
            <li><Link to="/careers">Careers</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Contact</h3>
          <ul className="footer-contact">
            <li>Addis Ababa, Ethiopia</li>
            <li><a href="mailto:info@BDN.com">info@BDN.com</a></li>
            <li><a href="tel:+251917893321">+251 917 893 321</a></li>
            <li><a href="tel:+251943340641">+251 943 340 641</a></li>
            <li><a href="tel:+251986599030">+251 986 599 030</a></li>
          </ul>
        </div>

        <div className="footer-col footer-newsletter">
          <h3>The monthly brief</h3>
          <p>Design and growth notes from the studio. No noise.</p>
          {state === "done" ? (
            <p className="form-success form-success--compact" role="status">
              <Check size={16} /> {message}
            </p>
          ) : (
            <form onSubmit={subscribe} className="newsletter-form">
              <label className="sr-only" htmlFor="newsletter-email">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (state === "error") setState("idle");
                }}
                placeholder="you@company.com"
              />
              <button type="submit" aria-label="Subscribe" disabled={state === "loading"}>
                {state === "loading" ? (
                  <Loader2 size={18} className="spin" />
                ) : (
                  <ArrowRight size={18} />
                )}
              </button>
            </form>
          )}
          {state === "error" && (
            <p className="form-error" role="alert">{message}</p>
          )}
        </div>
      </div>

      <div className="container footer-bottom">
        <a
          href="/dashboard/login"
          className="footer-copyright"
          style={{ color: "inherit", textDecoration: "none" }}
        >
          © {new Date().getFullYear()} BDN. All rights reserved.
        </a>
        <a href="/static/bdnpage/pdf/bdn_profolio.pdf" target="_blank" rel="noreferrer">
          Company portfolio (PDF)
        </a>
      </div>
    </footer>
  );
}
