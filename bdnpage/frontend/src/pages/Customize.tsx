import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { api, fieldError } from "../lib/api";
import type { Feature, Package } from "../lib/types";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";

type FormState = { name: string; company: string; phone: string; email: string };

const emptyForm: FormState = { name: "", company: "", phone: "", email: "" };

export function Customize() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<unknown>(null);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;
    api
      .packages()
      .then((data) => {
        if (alive) setPackages(data);
      })
      .catch((loadFailure: unknown) => {
        if (alive) {
          setLoadError(
            loadFailure instanceof Error
              ? loadFailure.message
              : "Could not load features.",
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

  const featureIndex = useMemo(() => {
    const map = new Map<number, Feature & { packageName: string }>();
    packages.forEach((pkg) => {
      pkg.feature_groups.forEach((group) => {
        group.features.forEach((feature) => {
          map.set(feature.id, { ...feature, packageName: pkg.name });
        });
      });
    });
    return map;
  }, [packages]);

  const selectedFeatures = useMemo(
    () =>
      selected
        .map((id) => featureIndex.get(id))
        .filter((feature): feature is Feature & { packageName: string } =>
          Boolean(feature),
        ),
    [featureIndex, selected],
  );

  const toggleFeature = (id: number) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const update = (key: keyof FormState) => (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    if (error) setError(null);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "loading") return;
    if (selected.length === 0) {
      setError(new Error("Choose at least one feature before sending your request."));
      return;
    }
    setState("loading");
    setError(null);
    try {
      const response = await api.customOrder({
        ...form,
        feature_ids: selected,
      });
      setMessage(response.message);
      setState("done");
    } catch (submitError) {
      setError(submitError);
      setState("idle");
    }
  };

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
                Build your own
              </span>
              <h1 className="page-title">
                Customize a package that fits <span className="grad-text">exactly</span>.
              </h1>
              <p className="page-lead">
                Pick the features you actually need from across our packages.
                Send the list and we will come back with a scoped quote.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="section">
          <div className="container">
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

            {loadError && (
              <div className="notice" role="alert">
                <strong>Could not load the builder.</strong> {loadError}
              </div>
            )}

            {!loading && !loadError && state === "done" && (
              <div className="custom-success" role="status">
                <span className="success-icon success-icon--lg">
                  <CheckCircle2 size={34} />
                </span>
                <h2>Your custom package is in.</h2>
                <p>{message}</p>
                <div className="custom-success-actions">
                  <Link to="/" className="btn btn-primary">
                    Back to home <ArrowRight size={17} />
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      setSelected([]);
                      setForm(emptyForm);
                      setState("idle");
                      setMessage("");
                    }}
                  >
                    Build another
                  </button>
                </div>
              </div>
            )}

            {!loading && !loadError && state !== "done" && (
              <div className="builder">
                <div className="builder-options">
                  {packages.map((pkg, pkgIndex) => (
                    <Reveal key={pkg.id} delay={pkgIndex * 0.05}>
                      <section className="builder-block">
                        <header>
                          <span className="builder-index">0{pkgIndex + 1}</span>
                          <div>
                            <h2>{pkg.name}</h2>
                            <p>{pkg.description}</p>
                          </div>
                          <span className="chip">{pkg.feature_count} features</span>
                        </header>
                        {pkg.feature_groups.map((group) => (
                          <div className="builder-group" key={`${pkg.id}-${group.category}`}>
                            <h3>{group.category}</h3>
                            <div className="check-grid">
                              {group.features.map((feature) => {
                                const checked = selected.includes(feature.id);
                                return (
                                  <label
                                    className={`check-card ${checked ? "is-checked" : ""}`}
                                    key={feature.id}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleFeature(feature.id)}
                                    />
                                    <span className="check-box">
                                      {checked && <Check size={13} strokeWidth={3} />}
                                    </span>
                                    <span>{feature.name}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </section>
                    </Reveal>
                  ))}
                </div>

                <aside className="builder-summary">
                  <div className="summary-card">
                    <span className="eyebrow eyebrow--plain">
                      <Sparkles size={14} /> Your selection
                    </span>
                    <h2>
                      {selected.length} {selected.length === 1 ? "feature" : "features"}
                    </h2>
                    {selectedFeatures.length === 0 ? (
                      <p className="muted">
                        Nothing selected yet. Tick features on the left to start
                        building.
                      </p>
                    ) : (
                      <ul className="summary-list">
                        {selectedFeatures.map((feature) => (
                          <li key={feature.id}>
                            <Check size={14} />
                            <span>{feature.name}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <form className="form summary-form" onSubmit={submit} noValidate>
                      <hr />
                      <h3>Where should we send the quote?</h3>
                      <label className="field">
                        <span>Full name</span>
                        <input
                          type="text"
                          value={form.name}
                          onChange={update("name")}
                          placeholder="Your name"
                          autoComplete="name"
                          required
                        />
                        {fieldError(error, "name") && (
                          <em className="field-error">{fieldError(error, "name")}</em>
                        )}
                      </label>
                      <label className="field">
                        <span>Company <small>optional</small></span>
                        <input
                          type="text"
                          value={form.company}
                          onChange={update("company")}
                          placeholder="Company"
                          autoComplete="organization"
                        />
                      </label>
                      <label className="field">
                        <span>Email</span>
                        <input
                          type="email"
                          value={form.email}
                          onChange={update("email")}
                          placeholder="you@company.com"
                          autoComplete="email"
                          required
                        />
                        {fieldError(error, "email") && (
                          <em className="field-error">{fieldError(error, "email")}</em>
                        )}
                      </label>
                      <label className="field">
                        <span>Phone</span>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={update("phone")}
                          placeholder="+251 9•• ••• •••"
                          autoComplete="tel"
                          required
                        />
                        {fieldError(error, "phone") && (
                          <em className="field-error">{fieldError(error, "phone")}</em>
                        )}
                      </label>

                      {error instanceof Error &&
                        !fieldError(error, "name") &&
                        !fieldError(error, "email") &&
                        !fieldError(error, "phone") && (
                          <p className="form-error" role="alert">{error.message}</p>
                        )}

                      <button
                        type="submit"
                        className="btn btn-primary form-submit"
                        disabled={state === "loading"}
                      >
                        {state === "loading" ? (
                          <><Loader2 size={18} className="spin" /> Sending…</>
                        ) : (
                          <>Request this package <ArrowRight size={18} /></>
                        )}
                      </button>
                      <p className="form-note">
                        No payment now. We confirm scope and price first.
                      </p>
                    </form>
                  </div>
                </aside>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
