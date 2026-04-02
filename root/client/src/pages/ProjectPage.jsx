import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { BoardColumn } from '../components/BoardColumn';
import { TaskModal } from '../components/TaskModal';
import { useAuth } from '../hooks/useAuth';
import { uniqueProjectMembers } from '../utils/format';

export function ProjectPage() {
  const { projectId } = useParams();
  const { token, user } = useAuth();
  const [project, setProject] = useState(null);
  const [boards, setBoards] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    priority: '',
    assignedTo: '',
  });
  const [inviteEmail, setInviteEmail] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [newTaskBoardId, setNewTaskBoardId] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isInviting, setIsInviting] = useState(false);

  const loadProjectPage = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [projectResponse, boardsResponse] = await Promise.all([
        api.getProject(projectId, token),
        api.getBoards(projectId, token),
      ]);

      setProject(projectResponse.data);
      setBoards(boardsResponse.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
    }
  }, [projectId, token]);

  useEffect(() => {
    loadProjectPage();
  }, [loadProjectPage]);

  const canManage = project?.owner?._id === user?._id;
  const members = useMemo(() => uniqueProjectMembers(project), [project]);

  const filteredBoards = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase();

    return boards.map((board) => ({
      ...board,
      tasks: board.tasks.filter((task) => {
        const matchesSearch =
          !searchTerm ||
          task.title.toLowerCase().includes(searchTerm) ||
          task.description?.toLowerCase().includes(searchTerm);
        const matchesPriority = !filters.priority || task.priority === filters.priority;
        const matchesAssignedTo =
          !filters.assignedTo || task.assignedTo?._id === filters.assignedTo;

        return matchesSearch && matchesPriority && matchesAssignedTo;
      }),
    }));
  }, [boards, filters]);

  const openCreateTask = (boardId) => {
    setSelectedTask(null);
    setNewTaskBoardId(boardId);
  };

  const closeTaskModal = () => {
    setSelectedTask(null);
    setNewTaskBoardId('');
  };

  const handleTaskSaved = async () => {
    closeTaskModal();
    setFeedback('Task saved successfully.');
    await loadProjectPage();
  };

  const handleTaskDeleted = async () => {
    closeTaskModal();
    setFeedback('Task deleted successfully.');
    await loadProjectPage();
  };

  const handleInvite = async (event) => {
    event.preventDefault();

    if (!inviteEmail.trim()) {
      return;
    }

    setIsInviting(true);
    setError('');
    setFeedback('');

    try {
      await api.inviteMember(projectId, { email: inviteEmail.trim() }, token);
      setInviteEmail('');
      setFeedback('Member invited successfully.');
      await loadProjectPage();
    } catch (inviteError) {
      setError(inviteError.message);
    } finally {
      setIsInviting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="panel">
        <p className="muted">Loading project workspace...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="panel">
        <h2>Project unavailable</h2>
        <p className="muted">The project could not be loaded.</p>
        <Link className="button" to="/">
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="stack-xl">
      <div className="breadcrumbs">
        <Link to="/">Dashboard</Link>
        <span>/</span>
        <span>{project.title}</span>
      </div>

      <section className="hero-card">
        <div>
          <span className="badge">{canManage ? 'Owner access' : 'Member access'}</span>
          <h1>{project.title}</h1>
          <p className="muted">{project.description || 'No project description yet.'}</p>
        </div>

        <div className="hero-card__stats">
          <div className="stat-card">
            <strong>{project.tasksCount}</strong>
            <span>Total tasks</span>
          </div>
          <div className="stat-card">
            <strong>{members.length}</strong>
            <span>Team members</span>
          </div>
        </div>
      </section>

      {error ? <div className="alert alert--error">{error}</div> : null}
      {feedback ? <div className="alert alert--success">{feedback}</div> : null}

      <section className="dashboard-grid">
        <div className="panel">
          <div className="section-heading">
            <h2>Workspace filters</h2>
            <p className="muted">Filter tasks across all three columns in real time.</p>
          </div>

          <div className="stack-md">
            <label className="field">
              <span>Search tasks</span>
              <input
                value={filters.search}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, search: event.target.value }))
                }
                placeholder="Search title or description"
              />
            </label>

            <div className="field-grid">
              <label className="field">
                <span>Priority</span>
                <select
                  value={filters.priority}
                  onChange={(event) =>
                    setFilters((current) => ({ ...current, priority: event.target.value }))
                  }
                >
                  <option value="">All priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>

              <label className="field">
                <span>Assignee</span>
                <select
                  value={filters.assignedTo}
                  onChange={(event) =>
                    setFilters((current) => ({ ...current, assignedTo: event.target.value }))
                  }
                >
                  <option value="">All members</option>
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {canManage ? (
              <form className="stack-sm" onSubmit={handleInvite}>
                <label className="field">
                  <span>Invite member by email</span>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(event) => setInviteEmail(event.target.value)}
                    placeholder="teammate@example.com"
                  />
                </label>
                <button className="button button--secondary" disabled={isInviting} type="submit">
                  {isInviting ? 'Inviting...' : 'Invite member'}
                </button>
              </form>
            ) : null}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading">
            <h2>Team</h2>
            <p className="muted">Project members available for task assignment.</p>
          </div>

          <div className="member-list">
            {members.map((member) => (
              <div className="member-card" key={member._id}>
                <strong>{member.name}</strong>
                <span>{member.email}</span>
                <span className="muted">{member.role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="board-grid">
        {filteredBoards.map((board) => (
          <BoardColumn
            key={board._id}
            board={board}
            canManage={canManage}
            onCreateTask={openCreateTask}
            onSelectTask={setSelectedTask}
          />
        ))}
      </section>

      {(selectedTask || newTaskBoardId) && (
        <TaskModal
          boards={boards}
          initialBoardId={newTaskBoardId}
          onClose={closeTaskModal}
          onDeleted={handleTaskDeleted}
          onSaved={handleTaskSaved}
          project={project}
          task={selectedTask}
        />
      )}
    </div>
  );
}
