import { Link } from 'react-router-dom';
import { formatDate } from '../utils/format';

export function ProjectCard({ project, isOwner, onDelete, onEdit }) {
  return (
    <article className="panel project-card">
      <div className="project-card__header">
        <div>
          <h3>{project.title}</h3>
          <p className="muted">{project.description || 'No project description yet.'}</p>
        </div>
        <span className="badge">{isOwner ? 'Owner' : 'Member'}</span>
      </div>

      <dl className="project-card__meta">
        <div>
          <dt>Owner</dt>
          <dd>{project.owner?.name}</dd>
        </div>
        <div>
          <dt>Members</dt>
          <dd>{project.members?.length || 0}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{formatDate(project.updatedAt)}</dd>
        </div>
      </dl>

      <div className="project-card__actions">
        <Link className="button" to={`/projects/${project._id}`}>
          Open project
        </Link>

        {isOwner ? (
          <>
            <button className="button button--secondary" type="button" onClick={() => onEdit(project)}>
              Edit
            </button>
            <button className="button button--danger" type="button" onClick={() => onDelete(project)}>
              Delete
            </button>
          </>
        ) : null}
      </div>
    </article>
  );
}
