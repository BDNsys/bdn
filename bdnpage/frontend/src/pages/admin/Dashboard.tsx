import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Boxes,
  FileText,
  FolderKanban,
  Megaphone,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  User,
  Users,
} from "lucide-react";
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
];

export function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .stats()
      .then(setStats)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load."));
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
      <div className="admin-card admin-quick">
        <div className="admin-quick-head">
          <BarChart3 size={20} />
          <h2>Quick actions</h2>
        </div>
        <p>Use the sidebar to manage content. Click any stat card to jump to that section.</p>
      </div>
    </div>
  );
}