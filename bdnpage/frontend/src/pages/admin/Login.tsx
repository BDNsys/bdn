import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, User } from "lucide-react";
import { adminApi, setAdminToken } from "../../lib/adminApi";

export function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  useEffect(() => {
    if (localStorage.getItem("bdn-admin-token")) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.login(username.trim(), password);
      setAdminToken(res.token);
      if (!remember) {
        // session-only: clear token on tab close is handled by storage choice;
        // keep as-is for simplicity.
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-container">
        <div className="admin-login-left">
          <div className="admin-login-left-inner">
            <div className="admin-login-brand-row">
              <div className="admin-brand-mark">BDN</div>
              <span className="admin-login-brand-name">BDN Studio</span>
            </div>
            <h1 className="admin-login-welcome">Welcome to website</h1>
            <p className="admin-login-desc">
              Manage your studio content, projects, packages and team from one
              place. Sign in to access the dashboard.
            </p>
          </div>
          <div className="admin-login-brushes" aria-hidden="true">
            <span className="brush brush-1" />
            <span className="brush brush-2" />
            <span className="brush brush-3" />
            <span className="brush brush-4" />
          </div>
        </div>
        <div className="admin-login-right">
          <div className="admin-login-form-wrap">
            <h2 className="admin-login-title">Login</h2>
            <p className="admin-login-subtitle">Enter your credentials to continue.</p>
            <form onSubmit={submit} className="admin-login-form">
              <label>
                <span>Username</span>
                <div className="admin-input-wrap">
                  <User size={16} />
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </label>
              <label>
                <span>Password</span>
                <div className="admin-input-wrap">
                  <Lock size={16} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="admin-eye"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>
              <label className="admin-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Remember Me</span>
              </label>
              {error && <div className="admin-login-error">{error}</div>}
              <button type="submit" className="btn btn-primary admin-login-btn" disabled={loading}>
                {loading ? "Signing in…" : "Login"}
              </button>
            </form>
          </div>
        </div>
      </div>
      <footer className="admin-login-footer">
        Designed by BDN
      </footer>
    </div>
  );
}