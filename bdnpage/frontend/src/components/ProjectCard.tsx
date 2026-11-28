import { ArrowUpRight } from "lucide-react";
import type { Project } from "../lib/types";

type ProjectCardProps = {
  project: Project;
  onOpen: (project: Project) => void;
};

export function ProjectCard({ project, onOpen }: ProjectCardProps) {
  return (
    <button
      type="button"
      className="project-card"
      onClick={() => onOpen(project)}
      aria-label={`View project: ${project.title}`}
    >
      <span className={`project-media ${project.is_logo ? "project-media--logo" : ""}`}>
        {project.image ? (
          <img src={project.image} alt="" loading="lazy" />
        ) : (
          <span className="media-placeholder">BDN</span>
        )}
        <span className="project-hover">
          <span>View project</span>
          <ArrowUpRight size={18} />
        </span>
        {project.category && <span className="project-tag">{project.category}</span>}
      </span>
      <span className="project-copy">
        <span className="project-title">{project.title}</span>
        <span className="project-desc">{project.description}</span>
      </span>
    </button>
  );
}
