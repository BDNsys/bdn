import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export function NotFound() {
  return (
    <>
      <Navbar />
      <main className="not-found">
        <span className="hero-grid" aria-hidden="true" />
        <div className="container not-found-inner">
          <span className="eyebrow eyebrow--light">404</span>
          <h1 className="page-title">This page took a different route.</h1>
          <p className="page-lead">
            The link may be old, or the page may have moved. The work is still
            here.
          </p>
          <div className="not-found-actions">
            <Link to="/" className="btn btn-primary">
              <ArrowLeft size={17} /> Back home
            </Link>
            <Link to="/projects" className="btn btn-on-dark">
              See our projects
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
