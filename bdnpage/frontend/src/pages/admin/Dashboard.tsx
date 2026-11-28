import { useEffect, useState } from "react";
import {
  Boxes,
  FileText,
  FolderKanban,
  Megaphone,
  MessageSquare,
  Package,
  ShoppingBag,
  User,
  Users,
} from "lucide-react";
import { adminApi } from "../../lib/adminApi";

const statCards = [
  { key: "packages", label: "Packages", icon: Package, color: "#f7941d" },
  { key: "projects", label: "Projects", icon: FolderKanban, color: "#4f46e5" },
  { key: "personnel", label: "Team members", icon: Users, color: "#0ea5e9" },
  { key: "vacancies", label: "Vacancies", icon: Megaphone, color: "#10b981" },
  { key: "testimonials", label: "Testimonials", icon: MessageSquare, color: "#ec4899" },
  { key: "categories", label: "Categories", icon: Boxes, color: "#8b5cf6" },
  { key: "features", label: "Features", icon: Settings2Icon, color: "#f59e0b" },
  { key: "orders", label: "Orders", icon: ShoppingBag, color: "#ef4444" },
  { key: "comments", label: "Comments", icon: FileText, color: "#64748b" },
  { key: "subscribers", label: "Subscribers", icon: User, color: "#14b8a6" },
];

function Settings2Icon(props: any) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function AdminDashboard() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .stats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <h1>Dashboard</h1>
        <p>Overview of your studio content.</p>
      </div>
      {error && <div className="admin-error">{error}</div>}
      <div className="admin-stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.key} className="admin-stat-card">
              <div className="admin-stat-icon" style={{ background: `${card.color}22`, color: card.color }}>
                <Icon size={22} />
              </div>
              <div>
                <div className="admin-stat-value">{stats ? stats[card.key] ?? 0 : "—"}</div>
                <div className="admin-stat-label">{card.label}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="admin-card admin-quick">
        <h2>Quick actions</h2>
        <p>Use the sidebar to manage content. All changes are saved instantly to the database.</p>
      </div>
    </div>
  );
}