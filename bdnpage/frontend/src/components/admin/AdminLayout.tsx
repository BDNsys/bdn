import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Boxes,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderKanban,
  Globe,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Package,
  Search,
  Settings,
  Share2,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useState } from "react";
import { getAdminToken, setAdminToken } from "../../lib/adminApi";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/dashboard/social", label: "Social media", icon: Share2 },
  { to: "/dashboard/packages", label: "Packages", icon: Package },
  { to: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { to: "/dashboard/personnel", label: "Team", icon: Users },
  { to: "/dashboard/vacancies", label: "Vacancies", icon: Megaphone },
  { to: "/dashboard/testimonials", label: "Testimonials", icon: MessageSquare },
  { to: "/dashboard/categories", label: "Categories", icon: Boxes },
  { to: "/dashboard/features", label: "Features", icon: Settings },
  { to: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
  { to: "/dashboard/comments", label: "Comments", icon: FileText },
  { to: "/dashboard/subscribers", label: "Subscribers", icon: ImageIcon },
  { to: "/dashboard/notifications", label: "Notifications", icon: BarChart3 },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  function logout() {
    setAdminToken(null);
    navigate("/dashboard/login");
  }

  if (!getAdminToken()) {
    navigate("/dashboard/login");
    return null;
  }

  return (
    <div className={`admin-shell ${collapsed ? "is-collapsed" : ""}`}>
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-mark">BDN</div>
          {!collapsed && (
            <div>
              <div className="admin-brand-title">Admin</div>
              <div className="admin-brand-sub">Studio dashboard</div>
            </div>
          )}
          <button
            type="button"
            className="admin-collapse"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
        <nav className="admin-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "is-active" : ""}`
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
        <button type="button" className="admin-logout" onClick={logout} title="Sign out">
          <LogOut size={16} /> {!collapsed && "Sign out"}
        </button>
      </aside>
      <div className="admin-main-wrap">
        <header className="admin-topbar">
          <div className="admin-topbar-search">
            <Search size={16} />
            <input type="text" placeholder="Search…" disabled />
          </div>
          <div className="admin-topbar-right">
            <a className="admin-site-link" href="/">
              <Globe size={16} />
              <span>Back to website</span>
            </a>
            <div className="admin-topbar-user">
              <div className="admin-avatar">A</div>
              <div className="admin-user-meta">
                <div className="admin-user-name">admin</div>
                <div className="admin-user-role">Superadmin</div>
              </div>
            </div>
          </div>
        </header>
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}