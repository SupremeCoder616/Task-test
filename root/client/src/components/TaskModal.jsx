import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { formatDateTime, toDateInputValue, uniqueProjectMembers } from '../utils/format';

const defaultFormState = {
  title: '',
  description: '',
  priority: 'medium',
  dueDate: '',
  assignedTo: '',
  boardId: '',
};

export function TaskModal({ boards, project, task, initialBoardId, onClose, onSaved, onDeleted }) {
  const { token } = useAuth();
  const members = useMemo(() => uniqueProjectMembers(project), [project]);
  const [form, setForm] = useState(defaultFormState);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCommentsLoading, setIsCommentsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        dueDate: toDateInputValue(task.dueDate),
        assignedTo: task.assignedTo?._id || '',
        boardId: task.boardId?._id || task.boardId || '',
      });
      return;
    }

    setForm({
      ...defaultFormState,
      boardId: initialBoardId || boards[0]?._id || '',
    });
  }, [boards, initialBoardId, task]);

  useEffect(() => {
    if (!task) {
      setComments([]);
      return;
    }

    const loadComments = async () => {
      setIsCommentsLoading(true);

      try {
        const response = await api.getComments(task._id, token);
        setComments(response.data);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setIsCommentsLoading(false);
      }
    };

    loadComments();
  }, [task, token]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      dueDate: form.dueDate || undefined,
      assignedTo: form.assignedTo || undefined,
      boardId: form.boardId,
      projectId: project._id,
    };

    try {
      if (task) {
        const response = await api.updateTask(task._id, payload, token);
        onSaved(response.data);
      } else {
        const response = await api.createTask(payload, token);
        onSaved(response.data);
      }
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!task || !window.confirm('Delete this task?')) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await api.deleteTask(task._id, token);
      onDeleted(task._id);
    } catch (deleteError) {
      setError(deleteError.message);
      setIsSubmitting(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();

    if (!task || !commentText.trim()) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await api.createComment(
        {
          taskId: task._id,
          text: commentText.trim(),
        },
        token,
      );

      setComments((current) => [...current, response.data]);
      setCommentText('');
    } catch (commentError) {
      setError(commentError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="modal__header">
          <div>
            <h2>{task ? 'Update task' : 'Create task'}</h2>
            <p className="muted">Keep board, assignee, and due date aligned from one place.</p>
          </div>
          <button className="button button--ghost" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        {error ? <div className="alert alert--error">{error}</div> : null}

        <div className="modal__body">
          <form className="stack-lg" onSubmit={handleSubmit}>
            <div className="field-grid">
              <label className="field">
                <span>Title</span>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Implement login screen"
                  required
                />
              </label>

              <label className="field">
                <span>Priority</span>
                <select name="priority" value={form.priority} onChange={handleChange}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="4"
                placeholder="Add a clear task description"
              />
            </label>

            <div className="field-grid">
              <label className="field">
                <span>Board</span>
                <select name="boardId" value={form.boardId} onChange={handleChange} required>
                  {boards.map((board) => (
                    <option key={board._id} value={board._id}>
                      {board.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Assignee</span>
                <select name="assignedTo" value={form.assignedTo} onChange={handleChange}>
                  <option value="">Unassigned</option>
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name} ({member.email})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field">
              <span>Due date</span>
              <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
            </label>

            <div className="button-row">
              <button className="button" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Saving...' : task ? 'Save changes' : 'Create task'}
              </button>

              {task ? (
                <button
                  className="button button--danger"
                  disabled={isSubmitting}
                  type="button"
                  onClick={handleDelete}
                >
                  Delete task
                </button>
              ) : null}
            </div>
          </form>

          {task ? (
            <section className="comments-panel">
              <div className="comments-panel__header">
                <h3>Comments</h3>
                <p className="muted">{comments.length} updates</p>
              </div>

              <form className="stack-sm" onSubmit={handleAddComment}>
                <label className="field">
                  <span>Add a comment</span>
                  <textarea
                    rows="3"
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    placeholder="Leave a progress update"
                  />
                </label>
                <button className="button button--secondary" disabled={isSubmitting} type="submit">
                  Post comment
                </button>
              </form>

              <div className="comments-list">
                {isCommentsLoading ? <p className="muted">Loading comments...</p> : null}

                {!isCommentsLoading && !comments.length ? (
                  <div className="empty-state empty-state--compact">
                    <p>No comments yet.</p>
                  </div>
                ) : null}

                {comments.map((comment) => (
                  <article className="comment-card" key={comment._id}>
                    <div className="comment-card__header">
                      <strong>{comment.userId?.name || 'Unknown user'}</strong>
                      <span>{formatDateTime(comment.createdAt)}</span>
                    </div>
                    <p>{comment.text}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
