import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { ProjectCard } from '../components/ProjectCard';
import { useAuth } from '../hooks/useAuth';

const initialProjectForm = {
  title: '',
  description: '',
};

export function DashboardPage() {
  const { token, user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(initialProjectForm);
  const [editingProjectId, setEditingProjectId] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadProjects = useCallback(async (searchValue = '') => {
    setIsLoading(true);
    setError('');

    try {
      const response = await api.getProjects({ search: searchValue, page: 1, limit: 20 }, token);
      setProjects(response.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleProjectChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(initialProjectForm);
    setEditingProjectId('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    setFeedback('');

    try {
      if (editingProjectId) {
        await api.updateProject(editingProjectId, form, token);
        setFeedback('Project updated successfully.');
      } else {
        await api.createProject(form, token);
        setFeedback('Project created successfully.');
      }

      resetForm();
      await loadProjects(search);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearchSubmit = async (event) => {
    event.preventDefault();
    await loadProjects(search);
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete "${project.title}"?`)) {
      return;
    }

    setError('');
    setFeedback('');

    try {
      await api.deleteProject(project._id, token);
      setFeedback('Project deleted successfully.');
      await loadProjects(search);
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const handleEdit = (project) => {
    setEditingProjectId(project._id);
    setForm({
      title: project.title,
      description: project.description || '',
    });
    setFeedback('');
    setError('');
  };

  const ownedCount = useMemo(
    () => projects.filter((project) => project.owner?._id === user?._id).length,
    [projects, user?._id],
  );

  return (
    <div className="stack-xl">
      <section className="hero-card">
        <div>
          <span className="badge">Dashboard</span>
          <h1>Welcome back, {user?.name}</h1>
          <p className="muted">
            Create projects, manage your team workspace, and jump into board-level execution from
            one clean dashboard.
          </p>
        </div>

        <div className="hero-card__stats">
          <div className="stat-card">
            <strong>{projects.length}</strong>
            <span>Total projects</span>
          </div>
          <div className="stat-card">
            <strong>{ownedCount}</strong>
            <span>Owned by you</span>
          </div>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="panel">
          <div className="section-heading">
            <h2>{editingProjectId ? 'Edit project' : 'Create project'}</h2>
            <p className="muted">Every project gets default Todo, In Progress, and Done boards.</p>
          </div>

          {error ? <div className="alert alert--error">{error}</div> : null}
          {feedback ? <div className="alert alert--success">{feedback}</div> : null}

          <form className="stack-lg" onSubmit={handleSubmit}>
            <label className="field">
              <span>Project title</span>
              <input
                name="title"
                value={form.title}
                onChange={handleProjectChange}
                placeholder="Website redesign"
                required
              />
            </label>

            <label className="field">
              <span>Description</span>
              <textarea
                name="description"
                rows="5"
                value={form.description}
                onChange={handleProjectChange}
                placeholder="What is this project focused on?"
              />
            </label>

            <div className="button-row">
              <button className="button" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Saving...' : editingProjectId ? 'Update project' : 'Create project'}
              </button>

              {editingProjectId ? (
                <button className="button button--ghost" type="button" onClick={resetForm}>
                  Cancel editing
                </button>
              ) : null}
            </div>
          </form>
        </div>

        <div className="panel">
          <div className="section-heading">
            <h2>Your projects</h2>
            <p className="muted">Search the workspace and open a project board instantly.</p>
          </div>

          <form className="search-row" onSubmit={handleSearchSubmit}>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by project title"
            />
            <button className="button button--secondary" type="submit">
              Search
            </button>
          </form>

          <div className="stack-md">
            {isLoading ? <p className="muted">Loading projects...</p> : null}

            {!isLoading && !projects.length ? (
              <div className="empty-state">
                <h3>No projects found</h3>
                <p>Create your first project to start managing work.</p>
              </div>
            ) : null}

            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                isOwner={project.owner?._id === user?._id}
                project={project}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
