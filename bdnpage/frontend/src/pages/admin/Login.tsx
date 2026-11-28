import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, User } from "lucide-react";
import { adminApi, setAdminToken } from "../../lib/adminApi";

export function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.login(username.trim(), password);
      setAdminToken(res.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <div className="admin-brand-mark">BDN</div>
          <h1>Admin dashboard</h1>
          <p>Sign in to manage your studio content.</p>
        </div>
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
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          </label>
          {error && <div className="admin-login-error">{error}</div>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <div className="admin-login-hint">
          Superadmin: <code>admin</code> / <code>Admin@1234</code>
        </div>
      </div>
    </div>
  );
}