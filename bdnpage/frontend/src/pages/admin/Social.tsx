import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  ExternalLink,
  MousePointerClick,
  Pencil,
  Plus,
  Save,
  Share2,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { adminApi } from "../../lib/adminApi";
import { platformColor, platformIcon } from "../../components/socialPlatforms";

type LinkRow = {
  id: number;
  platform: string;
  platform_label: string;
  label: string;
  url: string;
  is_active: boolean;
  sort_order: number;
  clicks: number;
  last_clicked: string | null;
};

type PlatformStat = { platform: string; label: string; count: number };

type SocialStats = {
  total_clicks: number;
  today: number;
  last7: number;
  active_links: number;
  by_platform: PlatformStat[];
  daily: { date: string; total: number; [key: string]: number | string }[];
  recent: {
    id: number;
    platform: string;
    label: string;
    page: string;
    created_at: string;
  }[];
  platforms: { value: string; label: string }[];
};

const PIE_COLORS = ["#f7941d", "#0ea5e9", "#6366f1", "#10b981", "#ec4899", "#ef4444", "#14b8a6"];

const emptyForm = {
  platform: "",
  label: "",
  url: "",
  sort_order: 0,
  is_active: true,
};

function timeAgo(iso: string | null) {
  if (!iso) return "never";
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function AdminSocial() {
  const [links, setLinks] = useState<LinkRow[]>([]);
  const [stats, setStats] = useState<SocialStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [modal, setModal] = useState<{ mode: "create" | "edit"; row?: LinkRow } | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [linkData, statsData] = await Promise.all([
        adminApi.list("social-links"),
        adminApi.socialStats(),
      ]);
      setLinks(Array.isArray(linkData) ? linkData : []);
      setStats(statsData);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load social data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const topPlatform = stats?.by_platform[0];
  const maxPlatform = Math.max(1, ...(stats?.by_platform.map((p) => p.count) ?? [0]));

  const donutData = useMemo(
    () => (stats?.by_platform ?? []).filter((p) => p.count > 0),
    [stats],
  );

  const availablePlatforms = useMemo(() => {
    const used = new Set(links.map((link) => link.platform));
    return (stats?.platforms ?? []).filter(
      (platform) => modal?.mode === "edit" || !used.has(platform.value),
    );
  }, [links, stats, modal]);

  function openCreate() {
    setForm({ ...emptyForm });
    setModal({ mode: "create" });
  }

  function openEdit(row: LinkRow) {
    setForm({
      platform: row.platform,
      label: row.label,
      url: row.url,
      sort_order: row.sort_order,
      is_active: row.is_active,
    });
    setModal({ mode: "edit", row });
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        platform: form.platform,
        label: form.label,
        url: form.url,
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
      };
      if (modal?.mode === "create") {
        await adminApi.create("social-links", payload);
        setToast("Social link added.");
      } else if (modal?.row) {
        await adminApi.update("social-links", modal.row.id, payload);
        setToast("Social link updated.");
      }
      setModal(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(row: LinkRow) {
    try {
      await adminApi.update("social-links", row.id, { is_active: !row.is_active });
      setToast(row.is_active ? "Link paused." : "Link is live.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed.");
    }
  }

  async function remove(row: LinkRow) {
    if (!confirm(`Delete the ${row.label || row.platform_label} link and its click history?`)) return;
    try {
      await adminApi.remove("social-links", row.id);
      setToast("Link deleted.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    }
  }

  return (
    <div className="admin-page social-admin">
      {toast && <div className="admin-toast">{toast}</div>}

      <div className="social-hero">
        <div>
          <span className="social-hero__eyebrow">
            <Share2 size={14} /> Social command center
          </span>
          <h1>Social media</h1>
          <p>
            Watch every click from the floating follow button, manage your channels and
            keep the links your visitors actually use.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add social link
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {loading || !stats ? (
        <div className="admin-loading">Loading social analytics…</div>
      ) : (
        <>
          <div className="social-kpis">
            <article className="social-kpi social-kpi--orange">
              <span className="social-kpi__icon"><MousePointerClick size={20} /></span>
              <div>
                <strong>{stats.total_clicks.toLocaleString()}</strong>
                <span>Total clicks</span>
              </div>
              <small>all time</small>
            </article>
            <article className="social-kpi social-kpi--blue">
              <span className="social-kpi__icon"><Activity size={20} /></span>
              <div>
                <strong>{stats.today.toLocaleString()}</strong>
                <span>Clicks today</span>
              </div>
              <small>since midnight</small>
            </article>
            <article className="social-kpi social-kpi--green">
              <span className="social-kpi__icon"><TrendingUp size={20} /></span>
              <div>
                <strong>{stats.last7.toLocaleString()}</strong>
                <span>Last 7 days</span>
              </div>
              <small>rolling week</small>
            </article>
            <article className="social-kpi social-kpi--purple">
              <span className="social-kpi__icon"><CalendarDays size={20} /></span>
              <div>
                <strong>{stats.active_links.toLocaleString()}</strong>
                <span>Active links</span>
              </div>
              <small>{links.length} configured</small>
            </article>
          </div>

          <div className="social-charts">
            <div className="admin-card social-chart">
              <div className="social-chart__head">
                <div>
                  <h2>Click activity</h2>
                  <span>Daily clicks from the floating social button</span>
                </div>
                <span className="social-chart__badge">Last 14 days</span>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={stats.daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="socialArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f7941d" stopOpacity={0.42} />
                      <stop offset="95%" stopColor="#f7941d" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ece4d8" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#8a7f72" }} tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#8a7f72" }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 14,
                      border: "1px solid #f0e6d8",
                      boxShadow: "0 12px 30px rgba(13,11,9,.12)",
                      fontSize: 12,
                    }}
                    labelStyle={{ fontWeight: 600, color: "#171310" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Clicks"
                    stroke="#f7941d"
                    strokeWidth={2.5}
                    fill="url(#socialArea)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="admin-card social-chart social-chart--pie">
              <div className="social-chart__head">
                <div>
                  <h2>By platform</h2>
                  <span>Where the clicks come from</span>
                </div>
              </div>
              {donutData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={210}>
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="count"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={92}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {donutData.map((entry, index) => (
                          <Cell
                            key={entry.platform}
                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: 14,
                          border: "1px solid #f0e6d8",
                          boxShadow: "0 12px 30px rgba(13,11,9,.12)",
                          fontSize: 12,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="social-legend">
                    {donutData.map((entry, index) => (
                      <div key={entry.platform} className="social-legend__item">
                        <span
                          className="social-legend__dot"
                          style={{ background: PIE_COLORS[index % PIE_COLORS.length] }}
                        />
                        <span className="social-legend__name">{entry.label}</span>
                        <span className="social-legend__value">{entry.count}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="social-empty">
                  <Share2 size={26} />
                  <strong>No clicks yet</strong>
                  <span>Clicks from the floating button will appear here.</span>
                </div>
              )}
            </div>
          </div>

          <div className="social-section-head">
            <div>
              <h2>Your channels</h2>
              <span>
                {topPlatform
                  ? `${topPlatform.label} is leading with ${topPlatform.count} clicks`
                  : "Add the channels visitors should see"}
              </span>
            </div>
            <button type="button" className="btn btn-ghost" onClick={load}>
              Refresh
            </button>
          </div>

          <div className="social-link-grid">
            {links.map((row) => {
              const Icon = platformIcon(row.platform);
              const color = platformColor(row.platform);
              return (
                <article
                  key={row.id}
                  className={`social-link-card ${row.is_active ? "" : "is-paused"}`}
                  style={{ ["--brand" as string]: color }}
                >
                  <div className="social-link-card__top">
                    <span className="social-link-card__icon">
                      <Icon size={20} />
                    </span>
                    <div className="social-link-card__meta">
                      <h3>{row.label || row.platform_label}</h3>
                      <span className={`social-status ${row.is_active ? "is-on" : "is-off"}`}>
                        {row.is_active ? "Live" : "Paused"}
                      </span>
                    </div>
                    <a
                      className="social-link-card__open"
                      href={row.url}
                      target="_blank"
                      rel="noreferrer"
                      title="Open link"
                    >
                      <ExternalLink size={15} />
                    </a>
                  </div>

                  <a className="social-link-card__url" href={row.url} target="_blank" rel="noreferrer">
                    {row.url}
                  </a>

                  <div className="social-link-card__stats">
                    <div>
                      <strong>{row.clicks.toLocaleString()}</strong>
                      <span>clicks</span>
                    </div>
                    <div>
                      <strong>{timeAgo(row.last_clicked)}</strong>
                      <span>last click</span>
                    </div>
                  </div>

                  <div className="social-link-card__actions">
                    <button type="button" onClick={() => toggle(row)}>
                      {row.is_active ? "Pause" : "Activate"}
                    </button>
                    <button type="button" onClick={() => openEdit(row)} aria-label="Edit link">
                      <Pencil size={15} />
                    </button>
                    <button type="button" onClick={() => remove(row)} aria-label="Delete link">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              );
            })}

            <button type="button" className="social-link-card social-link-card--add" onClick={openCreate}>
              <span className="social-link-card__add-icon"><Plus size={20} /></span>
              <strong>Add a channel</strong>
              <span>Facebook, Instagram, LinkedIn and more</span>
            </button>
          </div>

          <div className="admin-card social-recent-card">
            <div className="social-chart__head">
              <div>
                <h2>Recent clicks</h2>
                <span>The latest visits to your social profiles</span>
              </div>
              <span className="social-chart__badge">{stats.recent.length} events</span>
            </div>
            {stats.recent.length === 0 ? (
              <div className="social-empty social-empty--row">
                <Share2 size={22} />
                <span>No clicks recorded yet.</span>
              </div>
            ) : (
              <ul className="social-recent">
                {stats.recent.map((event) => {
                  const Icon = platformIcon(event.platform);
                  return (
                    <li key={event.id}>
                      <span
                        className="social-recent__icon"
                        style={{ background: `${platformColor(event.platform)}1a`, color: platformColor(event.platform) }}
                      >
                        <Icon size={15} />
                      </span>
                      <div className="social-recent__body">
                        <strong>{event.label}</strong>
                        <span>{event.page || "/"}</span>
                      </div>
                      <time>{new Date(event.created_at).toLocaleString()}</time>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="social-bars admin-card">
            <div className="social-chart__head">
              <div>
                <h2>Channel leaderboard</h2>
                <span>Clicks per platform</span>
              </div>
            </div>
            {stats.by_platform.length === 0 ? (
              <div className="social-empty social-empty--row">
                <span>No platform data yet.</span>
              </div>
            ) : (
              stats.by_platform.map((entry) => (
                <div key={entry.platform} className="social-bar">
                  <span className="social-bar__label">{entry.label}</span>
                  <div className="social-bar__track">
                    <span
                      style={{
                        width: `${Math.max(6, (entry.count / maxPlatform) * 100)}%`,
                        background: platformColor(entry.platform),
                      }}
                    />
                  </div>
                  <strong>{entry.count}</strong>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {modal && (
        <div className="admin-modal-backdrop" onClick={() => setModal(null)}>
          <div className="admin-modal social-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <h2>{modal.mode === "create" ? "Add social link" : "Edit social link"}</h2>
              <button type="button" onClick={() => setModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-field">
                <label>Platform</label>
                <select
                  value={form.platform}
                  onChange={(e) => setForm((prev) => ({ ...prev, platform: e.target.value }))}
                >
                  <option value="">Choose a platform</option>
                  {availablePlatforms.map((platform) => (
                    <option key={platform.value} value={platform.value}>
                      {platform.label}
                    </option>
                  ))}
                  {modal.mode === "edit" && form.platform && !availablePlatforms.some((p) => p.value === form.platform) && (
                    <option value={form.platform}>{modal.row?.platform_label || form.platform}</option>
                  )}
                </select>
              </div>
              <div className="admin-field">
                <label>Label</label>
                <input
                  type="text"
                  value={form.label}
                  placeholder="BDN on Instagram"
                  onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))}
                />
              </div>
              <div className="admin-field">
                <label>URL</label>
                <input
                  type="url"
                  value={form.url}
                  placeholder="https://instagram.com/your-handle"
                  onChange={(e) => setForm((prev) => ({ ...prev, url: e.target.value }))}
                />
              </div>
              <div className="admin-field">
                <label>Sort order</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm((prev) => ({ ...prev, sort_order: Number(e.target.value) }))}
                />
              </div>
              <label className="admin-field admin-field--inline">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
                />
                <span>Show in the floating social button</span>
              </label>
            </div>
            <div className="admin-modal-foot">
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={save}
                disabled={saving || !form.platform || !form.url}
              >
                <Save size={16} /> {saving ? "Saving…" : "Save link"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
