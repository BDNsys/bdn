import { useEffect, useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import type { Package } from "../lib/types";
import { api, fieldError } from "../lib/api";
import { Modal } from "./Modal";

type OrderModalProps = {
  pkg: Package | null;
  onClose: () => void;
};

type FormState = {
  name: string;
  company: string;
  phone: string;
  email: string;
};

const emptyForm: FormState = { name: "", company: "", phone: "", email: "" };

export function OrderModal({ pkg, onClose }: OrderModalProps) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<unknown>(null);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  useEffect(() => {
    if (pkg) {
      setForm(emptyForm);
      setError(null);
      setMessage("");
      setState("idle");
    }
  }, [pkg]);

  const update = (key: keyof FormState) => (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pkg || state === "loading") return;
    setState("loading");
    setError(null);
    try {
      const response = await api.order({ ...form, package_id: pkg.id });
      setMessage(response.message);
      setState("done");
    } catch (submitError) {
      setError(submitError);
      setState("idle");
    }
  };

  return (
    <Modal
      open={Boolean(pkg)}
      onClose={onClose}
      title={state === "done" ? "Request received" : `Order the ${pkg?.name ?? ""} package`}
      eyebrow={state === "done" ? "Thank you" : "Package order"}
      size="sm"
    >
      {state === "done" ? (
        <div className="modal-success">
          <span className="success-icon"><Check size={26} /></span>
          <p>{message}</p>
          <p className="muted">A member of the team will call you on the number you provided.</p>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Back to packages
          </button>
        </div>
      ) : (
        <>
          {pkg && (
            <div className="order-summary">
              <div>
                <span className="order-summary-label">Selected package</span>
                <strong>{pkg.name}</strong>
              </div>
              <span className="chip">{pkg.feature_count} features</span>
            </div>
          )}
          <p className="modal-lead">
            Leave your details and we will confirm scope, timeline and pricing
            within one working day.
          </p>
          <form className="form" onSubmit={submit} noValidate>
            <div className="form-row">
              <label className="field">
                <span>Full name</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={update("name")}
                  placeholder="Abebe Tesfaye"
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
                  placeholder="Studio or business"
                  autoComplete="organization"
                />
              </label>
            </div>
            <div className="form-row">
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
            </div>

            {error instanceof Error && !fieldError(error, "name") && (
              <p className="form-error" role="alert">{error.message}</p>
            )}

            <button type="submit" className="btn btn-primary form-submit" disabled={state === "loading"}>
              {state === "loading" ? (
                <><Loader2 size={18} className="spin" /> Sending…</>
              ) : (
                <>Send request <ArrowRight size={18} /></>
              )}
            </button>
            <p className="form-note">
              No payment now. This is a request, not a checkout.
            </p>
          </form>
        </>
      )}
    </Modal>
  );
}
