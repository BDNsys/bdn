import { useState } from "react";
import { ArrowRight, Check, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { api, fieldError } from "../lib/api";

type FormState = { name: string; email: string; phone: string; comment: string };

const emptyForm: FormState = { name: "", email: "", phone: "", comment: "" };

export function ContactSection() {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<unknown>(null);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [message, setMessage] = useState("");

  const update = (key: keyof FormState) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    if (error) setError(null);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "loading") return;
    setState("loading");
    setError(null);
    try {
      const response = await api.contact(form);
      setMessage(response.message);
      setState("done");
      setForm(emptyForm);
    } catch (submitError) {
      setError(submitError);
      setState("idle");
    }
  };

  return (
    <section className="contact-section" id="contact">
      <div className="container">
        <div className="contact-grid">
          <div className="contact-copy">
            <span className="eyebrow eyebrow--light">
              <span className="eyebrow-dot" aria-hidden="true" />
              Contact
            </span>
            <h2 className="section-title section-title--light">
              Tell us what you want to build.
            </h2>
            <p className="section-lead section-lead--light">
              Whether it is a new identity, a website that has to convert, or a
              campaign that needs momentum — we start with a conversation.
            </p>

            <ul className="contact-details">
              <li>
                <span className="contact-icon"><MapPin size={18} /></span>
                <div><strong>Studio</strong><span>Addis Ababa, Ethiopia</span></div>
              </li>
              <li>
                <span className="contact-icon"><Mail size={18} /></span>
                <div>
                  <strong>Email</strong>
                  <a href="mailto:info@BDN.com">info@BDN.com</a>
                </div>
              </li>
              <li>
                <span className="contact-icon"><Phone size={18} /></span>
                <div>
                  <strong>Phone</strong>
                  <a href="tel:+251917893321">+251 917 893 321</a>
                </div>
              </li>
            </ul>

            <a
              className="map-card"
              href="https://maps.google.com/?q=9.0632885,38.8744156"
              target="_blank"
              rel="noreferrer"
            >
              <span className="map-pin"><MapPin size={20} /></span>
              <span>
                <strong>Find us on the map</strong>
                <span>Open in Google Maps</span>
              </span>
              <ArrowRight size={18} />
            </a>
          </div>

          <div className="contact-card">
            {state === "done" ? (
              <div className="contact-success" role="status">
                <span className="success-icon"><Check size={26} /></span>
                <h3>Message sent</h3>
                <p>{message}</p>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setState("idle")}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form className="form" onSubmit={submit} noValidate>
                <h3>Start a project</h3>
                <p className="form-sub">Fields marked with an asterisk are required.</p>
                <div className="form-row">
                  <label className="field">
                    <span>Name *</span>
                    <input
                      type="text"
                      value={form.name}
                      onChange={update("name")}
                      placeholder="Your full name"
                      autoComplete="name"
                      required
                    />
                    {fieldError(error, "name") && (
                      <em className="field-error">{fieldError(error, "name")}</em>
                    )}
                  </label>
                  <label className="field">
                    <span>Email *</span>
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
                </div>
                <label className="field">
                  <span>Phone *</span>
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
                <label className="field">
                  <span>Project details *</span>
                  <textarea
                    rows={5}
                    value={form.comment}
                    onChange={update("comment")}
                    placeholder="What are you building, and what does success look like?"
                    required
                  />
                  {fieldError(error, "comment") && (
                    <em className="field-error">{fieldError(error, "comment")}</em>
                  )}
                </label>

                {error instanceof Error &&
                  !fieldError(error, "name") &&
                  !fieldError(error, "email") &&
                  !fieldError(error, "phone") &&
                  !fieldError(error, "comment") && (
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
                    <>Send message <ArrowRight size={18} /></>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
