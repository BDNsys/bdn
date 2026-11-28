import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";
import { api } from "../lib/api";
import type { SearchResult } from "../lib/types";

const typeLabels: Record<SearchResult["type"], string> = {
  project: "Project",
  package: "Package",
  vacancy: "Vacancy",
  person: "Team",
  testimonial: "Testimonial",
};

export function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const [input, setInput] = useState(q);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInput(q);
  }, [q]);

  useEffect(() => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .search(q)
      .then((data) => {
        if (cancelled) return;
        setResults(data.results);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message ?? "Search failed.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [q]);

  const grouped = useMemo(() => {
    const groups: Record<string, SearchResult[]> = {};
    for (const r of results) {
      (groups[r.type] ??= []).push(r);
    }
    return groups;
  }, [results]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setParams(input.trim() ? { q: input.trim() } : {});
  }

  return (
    <main className="container" style={{ padding: "calc(var(--nav-h) + 40px) 0 80px" }}>
      <h1 style={{ fontFamily: "var(--font-display)" }}>Search</h1>
      <form onSubmit={submit} className="search-form" style={{ margin: "24px 0 40px" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <SearchIcon size={20} />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search projects, packages, vacancies..."
            autoFocus
            style={{
              flex: 1,
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--line-strong)",
              background: "var(--card)",
              color: "var(--text)",
              fontSize: 16,
            }}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            Search
          </button>
        </div>
      </form>

      {loading && <p>Searching…</p>}
      {error && <p style={{ color: "#b42318" }}>{error}</p>}
      {!loading && q && results.length === 0 && (
        <p>No results for “{q}”.</p>
      )}

      {Object.entries(grouped).map(([type, items]) => (
        <section key={type} style={{ marginBottom: 40 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22 }}>
            {typeLabels[type as SearchResult["type"]]}s
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 16,
              marginTop: 16,
            }}
          >
            {items.map((r) => (
              <Link
                key={`${r.type}-${r.id}`}
                to={r.url}
                className="card"
                style={{
                  padding: 16,
                  borderRadius: "var(--radius)",
                  border: "1px solid var(--line)",
                  background: "var(--card)",
                  display: "block",
                }}
              >
                {r.image && (
                  <img
                    src={r.image}
                    alt={r.title}
                    style={{
                      width: "100%",
                      height: 140,
                      objectFit: "cover",
                      borderRadius: "var(--radius-sm)",
                      marginBottom: 12,
                    }}
                  />
                )}
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>
                  {r.subtitle}
                </div>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{r.title}</div>
                <div
                  style={{
                    fontSize: 14,
                    color: "var(--muted)",
                    overflow: "hidden",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                  }}
                >
                  {r.description}
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}