import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  Boxes,
  FileText,
  FolderKanban,
  Megaphone,
  MessageSquare,
  Package,
  Settings,
  Share2,
  ShoppingBag,
  User,
  Users,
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

const statCards = [
  { key: "packages", label: "Packages", icon: Package, color: "#f7941d", to: "/dashboard/packages" },
  { key: "projects", label: "Projects", icon: FolderKanban, color: "#6366f1", to: "/dashboard/projects" },
  { key: "personnel", label: "Team members", icon: Users, color: "#0ea5e9", to: "/dashboard/personnel" },
  { key: "vacancies", label: "Vacancies", icon: Megaphone, color: "#10b981", to: "/dashboard/vacancies" },
  { key: "testimonials", label: "Testimonials", icon: MessageSquare, color: "#ec4899", to: "/dashboard/testimonials" },
  { key: "categories", label: "Categories", icon: Boxes, color: "#8b5cf6", to: "/dashboard/categories" },
  { key: "features", label: "Features", icon: Settings, color: "#f59e0b", to: "/dashboard/features" },
  { key: "orders", label: "Orders", icon: ShoppingBag, color: "#ef4444", to: "/dashboard/orders" },
  { key: "comments", label: "Comments", icon: FileText, color: "#64748b", to: "/dashboard/comments" },
  { key: "subscribers", label: "Subscribers", icon: User, color: "#14b8a6", to: "/dashboard/subscribers" },
  { key: "social_clicks", label: "Social clicks", icon: Share2, color: "#f43f5e", to: "/dashboard/social" },
];

const PIE_COLORS = ["#f7941d", "#6366f1", "#0ea5e9", "#10b981", "#ec4899"];

export function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [activity, setActivity] = useState<any[]>([]);
  const [chartData, setChartData] = useState<{ monthly: any[]; distribution: any[] } | null>(null);
  const [social, setSocial] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi.stats().then(setStats).catch((e) => setError(e.message));
    adminApi.activity().then(setActivity).catch(() => {});
    adminApi.chartData().then(setChartData).catch(() => {});
    adminApi.socialStats().then(setSocial).catch(() => {});
  }, []);

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back. Here's an overview of your studio content.</p>
        </div>
      </div>
      {error && <div className="admin-error">{error}</div>}

      <div className="admin-stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              className="admin-stat-card admin-stat-card--clickable"
              onClick={() => navigate(card.to)}
            >
              <div className="admin-stat-icon" style={{ background: `${card.color}1a`, color: card.color }}>
                <Icon size={22} />
              </div>
              <div>
                <div className="admin-stat-value">{stats ? stats[card.key] ?? 0 : "—"}</div>
                <div className="admin-stat-label">{card.label}</div>
              </div>
              <div className="admin-stat-arrow">→</div>
            </button>
          );
        })}
      </div>

      <div className="admin-charts-grid">
        <div className="admin-card admin-chart-card">
          <div className="admin-chart-head">
            <h2>Growth over time</h2>
            <span>Orders, projects & subscribers</span>
          </div>
          <div className="admin-chart-body">
            {chartData && chartData.monthly.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={chartData.monthly}>
                  <defs>
                    <linearGradient id="gOrders" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f7941d" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f7941d" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gProjects" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="orders" stroke="#f7941d" fill="url(#gOrders)" strokeWidth={2} />
                  <Area type="monotone" dataKey="projects" stroke="#6366f1" fill="url(#gProjects)" strokeWidth={2} />
                  <Area type="monotone" dataKey="subscribers" stroke="#14b8a6" fill="transparent" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-chart-empty">No time-series data yet.</div>
            )}
          </div>
        </div>

        <div className="admin-card admin-chart-card">
          <div className="admin-chart-head">
            <h2>Content distribution</h2>
            <span>Records by type</span>
          </div>
          <div className="admin-chart-body admin-chart-body--pie">
            {chartData && chartData.distribution.some((d) => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={chartData.distribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {chartData.distribution.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-chart-empty">No data yet.</div>
            )}
            {chartData && chartData.distribution.some((d) => d.value > 0) && (
              <div className="admin-pie-legend">
                {chartData.distribution.map((d, i) => (
                  <div key={d.name} className="admin-pie-legend-item">
                    <span className="dot" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="name">{d.name}</span>
                    <span className="val">{d.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="admin-card admin-social-card">
        <div className="admin-chart-head">
          <h2>Social media performance</h2>
          <span>Clicks from the floating follow button</span>
        </div>
        <div className="admin-social-card-body">
          <div className="admin-social-total">
            <span>{social?.total_clicks ?? 0}</span>
            <small>total clicks</small>
            <em>{social ? `${social.today} today · ${social.last7} this week` : ""}</em>
          </div>
          <div className="admin-social-platforms">
            {(social?.by_platform ?? []).slice(0, 4).map((platform: any) => (
              <div key={platform.platform} className="admin-social-platform">
                <span>{platform.label}</span>
                <div className="track">
                  <span
                    style={{
                      width: `${Math.max(
                        4,
                        (platform.count / Math.max(1, social.by_platform[0]?.count ?? 1)) * 100,
                      )}%`,
                    }}
                  />
                </div>
                <strong>{platform.count}</strong>
              </div>
            ))}
            {(!social || social.by_platform.length === 0) && (
              <p className="admin-muted">No social clicks yet.</p>
            )}
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate("/dashboard/social")}
          >
            Open social dashboard <ArrowUpRight size={16} />
          </button>
        </div>
      </div>

      <div className="admin-card admin-activity-card">
        <div className="admin-chart-head">
          <h2>Recent activity</h2>
          <span>Latest events across the site</span>
        </div>
        {activity.length === 0 ? (
          <div className="admin-chart-empty">No recent activity.</div>
        ) : (
          <ul className="admin-activity-list">
            {activity.map((a, i) => (
              <li key={i} className="admin-activity-item">
                <div className="admin-activity-icon">
                  <Activity size={16} />
                </div>
                <div className="admin-activity-body">
                  <div className="admin-activity-title">{a.title}</div>
                  <div className="admin-activity-sub">{a.subtitle}</div>
                </div>
                <div className="admin-activity-time">
                  {a.time ? new Date(a.time).toLocaleString() : "—"}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}