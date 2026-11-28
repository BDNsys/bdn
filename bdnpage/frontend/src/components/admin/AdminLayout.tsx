import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Boxes,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  Users,
} from "lucide-react";
import { getAdminToken, setAdminToken } from "../../lib/adminApi";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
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

  function logout() {
    setAdminToken(null);
    navigate("/dashboard/login");
  }

  if (!getAdminToken()) {
    navigate("/dashboard/login");
    return null;
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-mark">BDN</div>
          <div>
            <div className="admin-brand-title">Admin</div>
            <div className="admin-brand-sub">Studio dashboard</div>
          </div>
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
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <button type="button" className="admin-logout" onClick={logout}>
          <LogOut size={16} /> Sign out
        </button>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}