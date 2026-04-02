const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:5000/api';

const buildHeaders = (token, customHeaders, hasBody) => {
  const headers = {
    ...customHeaders,
  };

  if (hasBody && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const parseResponse = async (response) => {
  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const error = new Error(payload?.message || 'Request failed');
    error.status = response.status;
    error.details = payload?.errors || [];
    throw error;
  }

  return payload;
};

const request = async (path, { method = 'GET', body, headers, token } = {}) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: buildHeaders(token, headers, body !== undefined),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  return parseResponse(response);
};

export const api = {
  login: (body) => request('/auth/login', { method: 'POST', body }),
  register: (body) => request('/auth/register', { method: 'POST', body }),
  getMe: (token) => request('/auth/me', { token }),
  getUsers: (params, token) =>
    request(`/users?${new URLSearchParams(params).toString()}`, { token }),
  getProjects: (params, token) =>
    request(`/projects?${new URLSearchParams(params).toString()}`, { token }),
  getProject: (projectId, token) => request(`/projects/${projectId}`, { token }),
  createProject: (body, token) => request('/projects', { method: 'POST', body, token }),
  updateProject: (projectId, body, token) =>
    request(`/projects/${projectId}`, { method: 'PUT', body, token }),
  deleteProject: (projectId, token) =>
    request(`/projects/${projectId}`, { method: 'DELETE', token }),
  inviteMember: (projectId, body, token) =>
    request(`/projects/${projectId}/invite`, { method: 'POST', body, token }),
  getBoards: (projectId, token) => request(`/boards/${projectId}`, { token }),
  createTask: (body, token) => request('/tasks', { method: 'POST', body, token }),
  updateTask: (taskId, body, token) =>
    request(`/tasks/${taskId}`, { method: 'PUT', body, token }),
  deleteTask: (taskId, token) => request(`/tasks/${taskId}`, { method: 'DELETE', token }),
  getComments: (taskId, token) => request(`/comments/${taskId}`, { token }),
  createComment: (body, token) => request('/comments', { method: 'POST', body, token }),
};

export { API_BASE_URL };
