import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarClock,
  MapPin,
  Search,
} from "lucide-react";
import { api } from "../lib/api";
import type { Vacancy } from "../lib/types";
import { formatDate, isClosed, salaryLabel } from "../lib/format";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import { Modal } from "../components/Modal";

export function Careers() {
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Vacancy | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .vacancies()
      .then((data) => {
        if (alive) setVacancies(data);
      })
      .catch((loadError: unknown) => {
        if (alive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load open roles.",
          );
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return vacancies;
    return vacancies.filter((vacancy) =>
      [vacancy.title, vacancy.company, vacancy.location, vacancy.job_type, vacancy.description]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [query, vacancies]);

  return (
    <>
      <Navbar />
      <main>
        <section className="page-hero page-hero--compact">
          <span className="hero-grid" aria-hidden="true" />
          <span className="hero-glow hero-glow--soft" aria-hidden="true" />
          <div className="container page-hero-inner">
            <Reveal>
              <span className="eyebrow eyebrow--light">
                <span className="eyebrow-dot" aria-hidden="true" />
                Careers
              </span>
              <h1 className="page-title">
                Do work you would <span className="grad-text">sign your name to</span>.
              </h1>
              <p className="page-lead">
                Small team, senior expectations, real ownership. If that sounds
                like your kind of place, take a look at what is open.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="careers-toolbar">
              <label className="search-field">
                <Search size={18} aria-hidden="true" />
                <span className="sr-only">Search vacancies</span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by role, location or type…"
                />
              </label>
              <span className="careers-count">
                {visible.length} {visible.length === 1 ? "role" : "roles"} open
              </span>
            </div>

            {loading && (
              <div className="skeleton-grid" aria-hidden="true">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div className="skeleton-card" key={index}>
                    <span className="skeleton-line skeleton-line--short" />
                    <span className="skeleton-line" />
                    <span className="skeleton-line skeleton-line--mid" />
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="notice" role="alert">
                <strong>Could not load roles.</strong> {error}
              </div>
            )}

            {!loading && !error && (
              <div className="vacancy-list">
                {visible.map((vacancy, index) => {
                  const closed = isClosed(vacancy.application_deadline);
                  return (
                    <Reveal key={vacancy.id} delay={index * 0.06}>
                      <button
                        type="button"
                        className="vacancy-row"
                        onClick={() => setActive(vacancy)}
                      >
                        <span className="vacancy-main">
                          <span className="vacancy-flags">
                            <span className="chip">{vacancy.job_type}</span>
                            {closed && <span className="chip chip--muted">Closed</span>}
                          </span>
                          <span className="vacancy-title">{vacancy.title}</span>
                          <span className="vacancy-meta">
                            <span><Briefcase size={15} /> {vacancy.company}</span>
                            <span><MapPin size={15} /> {vacancy.location}</span>
                            <span><CalendarClock size={15} /> Apply by {formatDate(vacancy.application_deadline)}</span>
                          </span>
                        </span>
                        <span className="vacancy-salary">
                          <span>{salaryLabel(vacancy.salary)}</span>
                          <ArrowUpRight size={20} />
                        </span>
                      </button>
                    </Reveal>
                  );
                })}

                {visible.length === 0 && (
                  <div className="empty-card">
                    <Briefcase size={28} />
                    <h3>No roles match that search.</h3>
                    <p>
                      Try a different keyword, or send us your portfolio anyway at{" "}
                      <a href="mailto:info@BDN.com">info@BDN.com</a>.
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="cta-banner cta-banner--light">
              <div>
                <span className="eyebrow eyebrow--plain">Open application</span>
                <h3>Nothing fits today? Introduce yourself.</h3>
              </div>
              <Link to="/#contact" className="btn btn-primary">
                Get in touch <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.title ?? ""}
        eyebrow={active ? `${active.company} · ${active.job_type}` : "Open role"}
        size="md"
      >
        {active && (
          <div className="vacancy-detail">
            <div className="vacancy-detail-meta">
              <div><span>Location</span><strong>{active.location}</strong></div>
              <div><span>Salary</span><strong>{salaryLabel(active.salary)}</strong></div>
              <div><span>Apply by</span><strong>{formatDate(active.application_deadline)}</strong></div>
            </div>
            <p className="modal-lead vacancy-description">{active.description}</p>
            <div className="modal-actions">
              <a
                className="btn btn-primary"
                href={`mailto:info@BDN.com?subject=${encodeURIComponent(
                  `Application: ${active.title}`,
                )}`}
              >
                Apply for this role <ArrowUpRight size={17} />
              </a>
              <button type="button" className="btn btn-ghost" onClick={() => setActive(null)}>
                Close
              </button>
            </div>
            {isClosed(active.application_deadline) && (
              <p className="form-note">
                The listed deadline has passed, but late applications are still read.
              </p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
