import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, Pencil, Trash2, X, Save } from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import { resources, type FieldConfig, type ResourceConfig } from "./resourceConfigs";

function emptyForm(config: ResourceConfig): Record<string, any> {
  const o: Record<string, any> = {};
  for (const f of config.fields) {
    if (f.type === "boolean") o[f.name] = false;
    else if (f.type === "number") o[f.name] = "";
    else o[f.name] = "";
  }
  return o;
}

function toForm(config: ResourceConfig, row: any): Record<string, any> {
  const o = emptyForm(config);
  for (const f of config.fields) {
    if (row[f.name] !== undefined && row[f.name] !== null) {
      if (f.type === "boolean") o[f.name] = !!row[f.name];
      else if (f.type === "multiselect" || f.name === "features") {
        o[f.name] = Array.isArray(row[f.name]) ? row[f.name].join(",") : row[f.name];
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
      const ids = String(val || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      ids.forEach((id) => fd.append("features", id));
    } else if (val !== "" && val !== null && val !== undefined) {
      fd.append(f.name, String(val));
    }
  }
  return fd;
}

export function AdminResource() {
  const { resource } = useParams();
  const config = resource ? resources[resource] : undefined;
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<{ mode: "create" | "edit"; row?: any } | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [saving, setSaving] = useState(false);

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
      load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource]);

  if (!config) {
    return <div className="admin-page"><h1>Unknown resource</h1></div>;
  }

  const canCreate = config.fields.length > 0;
  const canEdit = config.fields.length > 0;

  function openCreate() {
    setForm(emptyForm(config!));
    setFiles({});
    setModal({ mode: "create" });
  }

  function openEdit(row: any) {
    setForm(toForm(config!, row));
    setFiles({});
    setModal({ mode: "edit", row });
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const fd = buildFormData(config!, form, files);
      if (modal?.mode === "create") {
        await adminApi.create(config!.endpoint, fd);
      } else if (modal?.row) {
        await adminApi.update(config!.endpoint, modal.row.id, fd);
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
    if (!confirm(`Delete "${row[config!.titleField]}"?`)) return;
    try {
      await adminApi.remove(config!.endpoint, row.id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    }
  }

  function renderField(f: FieldConfig) {
    const val = form[f.name];
    const set = (v: any) => setForm((prev) => ({ ...prev, [f.name]: v }));
    switch (f.type) {
      case "textarea":
        return (
          <textarea
            value={val ?? ""}
            onChange={(e) => set(e.target.value)}
            required={f.required}
            rows={4}
          />
        );
      case "boolean":
        return (
          <input
            type="checkbox"
            checked={!!val}
            onChange={(e) => set(e.target.checked)}
          />
        );
      case "number":
        return (
          <input
            type="number"
            value={val ?? ""}
            onChange={(e) => set(e.target.value)}
            required={f.required}
          />
        );
      case "date":
        return (
          <input
            type="date"
            value={val ?? ""}
            onChange={(e) => set(e.target.value)}
            required={f.required}
          />
        );
      case "email":
        return (
          <input
            type="email"
            value={val ?? ""}
            onChange={(e) => set(e.target.value)}
            required={f.required}
          />
        );
      case "url":
        return (
          <input
            type="url"
            value={val ?? ""}
            onChange={(e) => set(e.target.value)}
            required={f.required}
          />
        );
      case "image":
        return (
          <div>
            {modal?.row?.[f.name] && (
              <img
                src={modal.row[f.name]}
                alt=""
                style={{ height: 60, borderRadius: 8, marginBottom: 6 }}
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFiles((prev) => ({ ...prev, [f.name]: e.target.files?.[0] || null }))}
            />
          </div>
        );
      case "select":
        return (
          <select value={val ?? ""} onChange={(e) => set(e.target.value)} required={f.required}>
            <option value="">—</option>
            {f.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      default:
        return (
          <input
            type="text"
            value={val ?? ""}
            onChange={(e) => set(e.target.value)}
            required={f.required}
          />
        );
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>{config.title}</h1>
          <p>Manage {config.title.toLowerCase()}.</p>
        </div>
        {canCreate && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> New
          </button>
        )}
      </div>
      {error && <div className="admin-error">{error}</div>}
      {loading ? (
        <div className="admin-loading">Loading…</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                {config.columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {config.columns.map((c) => (
                    <td key={c}>
                      {typeof row[c] === "boolean" ? (row[c] ? "Yes" : "No") : String(row[c] ?? "—")}
                    </td>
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
              {rows.length === 0 && (
                <tr>
                  <td colSpan={config.columns.length + 1} className="admin-empty">
                    No records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="admin-modal-backdrop" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h2>{modal.mode === "create" ? `New ${config.title}` : `Edit ${config.title}`}</h2>
              <button type="button" onClick={() => setModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="admin-modal-body">
              {config.fields.map((f) => (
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