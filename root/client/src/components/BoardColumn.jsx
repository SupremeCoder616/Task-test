import { formatDate } from '../utils/format';

export function BoardColumn({ board, canManage, onCreateTask, onSelectTask }) {
  return (
    <section className="board-column">
      <div className="board-column__header">
        <div>
          <h3>{board.title}</h3>
          <p className="muted">{board.tasks.length} tasks</p>
        </div>
        {canManage ? (
          <button className="button button--small" type="button" onClick={() => onCreateTask(board._id)}>
            Add task
          </button>
        ) : null}
      </div>

      <div className="board-column__list">
        {board.tasks.length ? (
          board.tasks.map((task) => (
            <button
              key={task._id}
              type="button"
              className="task-card"
              onClick={() => onSelectTask(task)}
            >
              <div className="task-card__row">
                <span className={`badge badge--${task.priority}`}>{task.priority}</span>
                <span className="muted">{task.assignedTo?.name || 'Unassigned'}</span>
              </div>
              <strong>{task.title}</strong>
              <p>{task.description || 'No description added.'}</p>
              <div className="task-card__row">
                <span>Due {formatDate(task.dueDate)}</span>
                <span>{board.title}</span>
              </div>
            </button>
          ))
        ) : (
          <div className="empty-state empty-state--compact">
            <p>No tasks in this column yet.</p>
          </div>
        )}
      </div>
    </section>
  );
}
