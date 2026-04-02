export const formatDate = (value) => {
  if (!value) {
    return 'No date';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
};

export const formatDateTime = (value) => {
  if (!value) {
    return 'Unknown';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
};

export const toDateInputValue = (value) => {
  if (!value) {
    return '';
  }

  return new Date(value).toISOString().slice(0, 10);
};

export const uniqueProjectMembers = (project) => {
  if (!project) {
    return [];
  }

  const map = new Map();

  [project.owner, ...(project.members || [])].forEach((member) => {
    if (member?._id) {
      map.set(member._id, member);
    }
  });

  return [...map.values()];
};
