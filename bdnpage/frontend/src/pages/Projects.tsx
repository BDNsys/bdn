import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "../lib/api";
import type { Project } from "../lib/types";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { Reveal } from "../components/Reveal";
import { ProjectCard } from "../components/ProjectCard";
import { ProjectModal } from "../components/ProjectModal";

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState<Project | null>(null);

  useEffect(() => {
    let alive = true;
    api
      .projects()
      .then((data) => {
        if (alive) setProjects(data);
      })
      .catch((loadError: unknown) => {
        if (alive) {
          setError(
            loadError instanceof Error ? loadError.message : "Could not load projects.",
          );
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const filters = useMemo(() => {
    const categories = new Set<string>();
    projects.forEach((project) => {
      if (project.category) categories.add(project.category);
    });
    return ["All", ...Array.from(categories)];
  }, [projects]);

  const visible = useMemo(
    () =>
      filter === "All"
        ? projects
        : projects.filter((project) => project.category === filter),
    [filter, projects],
  );

  return (
    <>
      <Navbar />
      <main>
        <section className="page-hero page-hero--compact">
          <span className="hero-grid" aria-hidden="true" />
          <span className="hero-glow hero-glow--soft" aria-hidden="true" />
          <div className="container page-hero-inner page-hero-inner--centered">
            <Reveal>
              <span className="eyebrow eyebrow--light">
                <span className="eyebrow-dot" aria-hidden="true" />
                Our work
              </span>
              <h1 className="page-title">
                Projects with a <span className="grad-text">point of view</span>.
              </h1>
              <p className="page-lead">
                Websites, identities and products built for clients who care how
                the details feel. Open a card to see the brief.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="section">
          <div className="container">
            {loading && (
              <div className="skeleton-grid" aria-hidden="true">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div className="skeleton-card" key={index}>
                    <span className="skeleton-block" />
                    <span className="skeleton-line" />
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="notice" role="alert">
                <strong>Could not load work.</strong> {error}
              </div>
            )}

            {!loading && !error && (
              <>
                <div className="filters" role="tablist" aria-label="Filter projects">
                  {filters.map((category) => (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={filter === category}
                      className={`filter-chip ${filter === category ? "is-active" : ""}`}
                      onClick={() => setFilter(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="projects-grid">
                  {visible.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onOpen={setActive}
                    />
                  ))}
                </div>

                {visible.length === 0 && (
                  <p className="empty-state">No projects in this category yet.</p>
                )}
              </>
            )}

            <div className="cta-banner cta-banner--light">
              <div>
                <span className="eyebrow eyebrow--plain">Your project next</span>
                <h3>Tell us what you are trying to build.</h3>
              </div>
              <Link to="/#contact" className="btn btn-primary">
                Start a project <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ProjectModal project={active} onClose={() => setActive(null)} />
    </>
  );
}
