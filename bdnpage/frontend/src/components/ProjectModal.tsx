import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import type { Project } from "../lib/types";
import { formatDate } from "../lib/format";
import { Modal } from "./Modal";

type ProjectModalProps = {
  project: Project | null;
  onClose: () => void;
};

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  return (
    <Modal
      open={Boolean(project)}
      onClose={onClose}
      title={project?.title ?? ""}
      eyebrow={project?.category ?? "Selected work"}
      size="lg"
    >
      {project && (
        <div className="project-modal">
          <div className="project-modal-media">
            {project.image ? (
              <img src={project.image} alt={`${project.title} preview`} />
            ) : (
              <div className="media-placeholder">BDN</div>
            )}
          </div>
          <div className="project-modal-body">
            <p className="modal-lead">{project.description}</p>
            <dl className="meta-grid">
              <div>
                <dt>Category</dt>
                <dd>{project.category ?? "Digital"}</dd>
              </div>
              <div>
                <dt>Delivered</dt>
                <dd>{formatDate(project.date ?? project.added_date)}</dd>
              </div>
            </dl>
            <div className="modal-actions">
              {project.link && (
                <a
                  className="btn btn-primary"
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  Visit live site <ExternalLink size={17} />
                </a>
              )}
              <Link to="/#contact" className="btn btn-ghost" onClick={onClose}>
                Start something similar
              </Link>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
