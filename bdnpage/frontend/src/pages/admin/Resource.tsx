import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, Pencil, Trash2, X, Save, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import { resources, type FieldConfig, type ResourceConfig } from "./resourceConfigs";

function emptyForm(config: ResourceConfig): Record<string, any> {
  const o: Record<string, any> = {};
  for (const f of config.fields) {
    if (f.type === "boolean") o[f.name] = false;
    else if (f.type === "number") o[f.name] = "";
    else if (f.name === "features") o[f.name] = [];
    else o[f.name] = "";
  }
  return o;
}

function toForm(config: ResourceConfig, row: any): Record<string, any> {
  const o = emptyForm(config);
  for (const f of config.fields) {
    if (row[f.name] !== undefined && row[f.name] !== null) {
      if (f.type === "boolean") o[f.name] = !!row[f.name];
      else if (f.name === "features") {
        o[f.name] = Array.isArray(row[f.name]) ? row[f.name] : [];
      } else o[f.name] = row[f.name];
    }
  }
  return o;
}

function buildFormData(config: ResourceConfig, form: Record<string, any>, files: Record<string, File | null>) {
  const fd = new FormData();
  for (const f of config.fields) {
    const val = form[f.name];
    if (f.type === "image") {
      if (files[f.name]) fd.append(f.name, files[f.name] as File);
    } else if (f.type === "boolean") {
      fd.append(f.name, val ? "true" : "false");
    } else if (f.name === "features") {
      const ids = Array.isArray(val) ? val : String(val || "").split(",").map((s) => s.trim()).filter(Boolean);
      ids.forEach((id) => fd.append("features", String(id)));
    } else if (val !== "" && val !== null && val !== undefined) {
      fd.append(f.name, String(val));
    }
  }
  return fd;
}

const PAGE_SIZE = 8;

function formatCell(value: any, key: string) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const text = String(value);
  const looksLikeDate =
    /^\d{4}-\d{2}-\d{2}$/.test(text) ||
    key.endsWith("_date") ||
    key.endsWith("_at") ||
    key === "date" ||
    key === "application_deadline";
  if (looksLikeDate) {
    const date = /^\d{4}-\d{2}-\d{2}$/.test(text)
      ? new Date(`${text}T00:00:00`)
      : new Date(text);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
  }
  return text;
}

export function AdminResource() {
  const { resource } = useParams();
  const config = resource ? resources[resource] : undefined;
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [modal, setModal] = useState<{ mode: "create" | "edit"; row?: any } | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [allFeatures, setAllFeatures] = useState<any[]>([]);
  const [allCategories, setAllCategories] = useState<any[]>([]);

  const load = async () => {
    if (!config) return;
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.list(config.endpoint);
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (config) {
      setForm(emptyForm(config));
      setFiles({});
      setQuery("");
      setPage(1);
      load();
      if (config.key === "packages") {
        adminApi
          .list("features")
          .then((d) => setAllFeatures(Array.isArray(d) ? d : []))
          .catch(() => setAllFeatures([]));
      }
      if (config.key === "projects" || config.key === "features") {
        adminApi
          .list("categories")
          .then((d) => setAllCategories(Array.isArray(d) ? d : []))
          .catch(() => setAllCategories([]));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource]);

  if (!config) {
    return <div className="admin-page"><h1>Unknown resource</h1></div>;
  }

  const cfg = config as ResourceConfig;
  const canCreate = cfg.fields.length > 0 && cfg.canCreate !== false;
  const canEdit = cfg.fields.length > 0;

  const filtered = useMemo(() => {
    if (!query.trim()) return rows;
    const q = query.toLowerCase();
    return rows.filter((r) =>
      cfg.columns.some((c) => String(r[c] ?? "").toLowerCase().includes(q)),
    );
  }, [rows, query, cfg.columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function openCreate() {
    setForm(emptyForm(cfg));
    setFiles({});
    setError(null);
    setModal({ mode: "create" });
  }

  function openEdit(row: any) {
    setForm(toForm(cfg, row));
    setFiles({});
    setError(null);
    setModal({ mode: "edit", row });
  }

  async function save() {
    const missing = cfg.fields.find(
      (f) => f.required && !String(form[f.name] ?? "").trim(),
    );
    if (missing) {
      setError(`${missing.label} is required.`);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const fd = buildFormData(cfg, form, files);
      if (modal?.mode === "create") {
        await adminApi.create(cfg.endpoint, fd);
        setToast("Created successfully.");
      } else if (modal?.row) {
        await adminApi.update(cfg.endpoint, modal.row.id, fd);
        setToast("Updated successfully.");
      }
      setModal(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: any) {
    if (!confirm(`Delete "${row[cfg.titleField]}"?`)) return;
    try {
      await adminApi.remove(cfg.endpoint, row.id);
      setToast("Deleted.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    }
  }

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(t);
  }, [toast]);

  function renderField(f: FieldConfig) {
    const val = form[f.name];
    const set = (v: any) => setForm((prev) => ({ ...prev, [f.name]: v }));
    if (f.name === "features") {
      const selected: number[] = Array.isArray(val) ? val : [];
      return (
        <div className="admin-checkbox-grid">
          {allFeatures.map((feat) => {
            const checked = selected.includes(feat.id);
            return (
              <label key={feat.id} className="admin-check-card">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...selected, feat.id]
                      : selected.filter((id) => id !== feat.id);
                    set(next);
                  }}
                />
                <span>
                  <strong>{feat.name}</strong>
                  {feat.category && <small>{feat.category}</small>}
                </span>
              </label>
            );
          })}
          {allFeatures.length === 0 && <span className="admin-muted">No features available.</span>}
        </div>
      );
    }
    switch (f.type) {
      case "textarea":
        return <textarea value={val ?? ""} onChange={(e) => set(e.target.value)} required={f.required} rows={4} />;
      case "boolean":
        return <input type="checkbox" checked={!!val} onChange={(e) => set(e.target.checked)} />;
      case "number":
        return <input type="number" value={val ?? ""} onChange={(e) => set(e.target.value)} required={f.required} />;
      case "date":
        return <input type="date" value={val ?? ""} onChange={(e) => set(e.target.value)} required={f.required} />;
      case "email":
        return <input type="email" value={val ?? ""} onChange={(e) => set(e.target.value)} required={f.required} />;
      case "url":
        return <input type="url" value={val ?? ""} onChange={(e) => set(e.target.value)} required={f.required} />;
      case "image":
        return (
          <div>
            {modal?.row?.[f.name] && (
              <img src={modal.row[f.name]} alt="" style={{ height: 60, borderRadius: 8, marginBottom: 6 }} />
            )}
            <input type="file" accept="image/*" onChange={(e) => setFiles((prev) => ({ ...prev, [f.name]: e.target.files?.[0] || null }))} />
          </div>
        );
      case "select": {
        const options =
          f.name === "category" && allCategories.length > 0
            ? allCategories.map((c) => ({ value: String(c.id), label: c.name }))
            : f.options ?? [];
        return (
          <select value={val ?? ""} onChange={(e) => set(e.target.value)} required={f.required}>
            <option value="">—</option>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      }
      default:
        return <input type="text" value={val ?? ""} onChange={(e) => set(e.target.value)} required={f.required} />;
    }
  }

  return (
    <div className="admin-page">
      {toast && <div className="admin-toast">{toast}</div>}
      <div className="admin-page-head">
        <div>
          <h1>{cfg.title}</h1>
          <p>Manage {cfg.title.toLowerCase()}.</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div className="admin-search">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
          {canCreate && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> New
            </button>
          )}
        </div>
      </div>
      {error && <div className="admin-error">{error}</div>}
      {loading ? (
        <div className="admin-loading">Loading…</div>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  {cfg.columns.map((c) => (
                    <th key={c}>{c.replace(/_/g, " ")}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => (
                  <tr key={row.id}>
                    {cfg.columns.map((c) => (
                      <td key={c}>{formatCell(row[c], c)}</td>
                    ))}
                    <td className="admin-actions-cell">
                      {canEdit && (
                        <button type="button" onClick={() => openEdit(row)} title="Edit">
                          <Pencil size={15} />
                        </button>
                      )}
                      <button type="button" onClick={() => remove(row)} title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
                {pageRows.length === 0 && (
                  <tr>
                    <td colSpan={cfg.columns.length + 1} className="admin-empty">
                      {query ? "No matches." : "No records yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="admin-pagination">
              <button type="button" disabled={currentPage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                <ChevronLeft size={16} />
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button type="button" disabled={currentPage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      {modal && (
        <div className="admin-modal-backdrop" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h2>{modal.mode === "create" ? `New ${cfg.title}` : `Edit ${cfg.title}`}</h2>
              <button type="button" onClick={() => setModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="admin-modal-body">
              {error && <div className="admin-error">{error}</div>}
              {cfg.fields.map((f) => (
                <div className="admin-field" key={f.name}>
                  <label>
                    {f.label}
                    {f.help && <small>{f.help}</small>}
                  </label>
                  {renderField(f)}
                </div>
              ))}
            </div>
            <div className="admin-modal-foot">
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>
                <Save size={16} /> {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}