import { useState } from "react";
import { ArrowRight, Check, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import type { Package } from "../lib/types";

type PackageCardProps = {
  pkg: Package;
  onOrder: (pkg: Package) => void;
  index: number;
};

export function PackageCard({ pkg, onOrder, index }: PackageCardProps) {
  const [expanded, setExpanded] = useState(false);
  const totalShown = pkg.feature_groups.reduce(
    (count, group) => count + Math.min(group.features.length, 3),
    0,
  );
  const remaining = Math.max(pkg.feature_count - totalShown, 0);
  const hasMore = pkg.feature_groups.some((g) => g.features.length > 3) || remaining > 0;

  return (
    <article
      className={`package-card ${pkg.most_pop ? "package-card--featured" : ""}`}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {pkg.most_pop && (
        <span className="popular-badge">
          <Sparkles size={13} /> Most popular
        </span>
      )}
      <header className="package-head">
        <span className="package-index">0{index + 1}</span>
        <h3>{pkg.name}</h3>
        <p>{pkg.description}</p>
      </header>

      <div className="package-body">
        {pkg.feature_groups.length === 0 && (
          <p className="muted">Feature list coming soon.</p>
        )}
        {pkg.feature_groups.map((group) => (
          <div className="feature-group" key={group.category}>
            <span className="feature-group-name">{group.category}</span>
            <ul>
              {(expanded ? group.features : group.features.slice(0, 3)).map((feature) => (
                <li key={feature.id}>
                  <Check size={14} strokeWidth={2.6} />
                  {feature.name}
                </li>
              ))}
            </ul>
            {!expanded && group.features.length > 3 && (
              <span className="feature-more">
                +{group.features.length - 3} more in {group.category}
              </span>
            )}
          </div>
        ))}
        {!expanded && remaining > 0 && (
          <p className="package-total">{pkg.feature_count} features in total</p>
        )}
        {hasMore && (
          <button
            type="button"
            className="feature-toggle"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? (
              <>
                Show less <ChevronUp size={14} />
              </>
            ) : (
              <>
                Show all features <ChevronDown size={14} />
              </>
            )}
          </button>
        )}
      </div>

      <footer className="package-foot">
        <button type="button" className="btn btn-block" onClick={() => onOrder(pkg)}>
          Order {pkg.name}
          <ArrowRight size={17} />
        </button>
      </footer>
    </article>
  );
}