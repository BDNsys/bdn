import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Share2, X } from "lucide-react";
import { api } from "../lib/api";
import type { SocialLink } from "../lib/types";
import { platformIcon } from "./socialPlatforms";

export function FloatingSocial() {
  const { pathname } = useLocation();
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [open, setOpen] = useState(false);
  const hidden = pathname.startsWith("/dashboard");

  useEffect(() => {
    if (hidden) return;
    api
      .socialLinks()
      .then(setLinks)
      .catch(() => setLinks([]));
  }, [hidden]);

  useEffect(() => {
    if (hidden) setOpen(false);
  }, [hidden]);

  if (hidden || links.length === 0) return null;

  function track(link: SocialLink) {
    fetch(`/api/social-links/${link.id}/click/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page: pathname }),
      keepalive: true,
    }).catch(() => {});
  }

  return (
    <div className={`floating-social ${open ? "is-open" : ""}`}>
      <div className="floating-social__panel" id="floating-social-panel">
        {links.map((link, index) => {
          const Icon = platformIcon(link.platform);
          return (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className={`floating-social__link floating-social__link--${link.platform}`}
              style={{ transitionDelay: open ? `${index * 45}ms` : "0ms" }}
              tabIndex={open ? 0 : -1}
              onClick={() => track(link)}
            >
              <span className="floating-social__icon">
                <Icon size={18} />
              </span>
              <span className="floating-social__label">
                {link.label || link.platform}
              </span>
            </a>
          );
        })}
      </div>
      <button
        type="button"
        className="floating-social__toggle"
        aria-expanded={open}
        aria-controls="floating-social-panel"
        aria-label={open ? "Close social links" : "Follow us on social media"}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={22} /> : <Share2 size={22} />}
      </button>
    </div>
  );
}
