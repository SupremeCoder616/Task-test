# API Documentation

Backend base URL:

```text
http://localhost:5000/api
```

Health endpoint:

```text
GET http://localhost:5000/health
```

## Authentication

Protected routes require a JWT in the `Authorization` header:

```text
Authorization: Bearer <token>
```

Public endpoints:

- `POST /auth/register`
- `POST /auth/login`
- `GET /health`

## Standard Response Format

Successful response:

```json
{
  "success": true,
  "data": {},
  "message": "Request successful"
}
```

Validation or error response:

```json
{
  "success": false,
  "data": {},
  "message": "Validation failed",
  "errors": []
}
```

## Auth Endpoints

### `POST /auth/register`

Register a new user.

Request body:

```json
{
  "name": "Kartik Sharma",
  "email": "kartik@example.com",
  "password": "password123",
  "role": "member"
}
```

Validation:

- `name` is required
- `email` must be valid
- `password` must be at least 8 characters
- `role` must be `admin` or `member` if provided

Success response:

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "name": "Kartik Sharma",
      "email": "kartik@example.com",
      "role": "member"
    },
    "token": "jwt_token"
  },
  "message": "User registered successfully"
}
```

### `POST /auth/login`

Log in an existing user.

Request body:

```json
{
  "email": "kartik@example.com",
  "password": "password123"
}
```

Success response:

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "name": "Kartik Sharma",
      "email": "kartik@example.com",
      "role": "member"
    },
    "token": "jwt_token"
  },
  "message": "Login successful"
}
```

### `GET /auth/me`

Get the currently authenticated user.

Headers:

```text
Authorization: Bearer <token>
```

## User Endpoints

### `GET /users`

Get paginated users for assignment/search.

Query params:

- `search` - search by name or email
- `page` - page number, minimum `1`
- `limit` - page size, `1` to `100`

Example:

```text
GET /users?search=kartik&page=1&limit=10
```

### `GET /users/:id`

Get a single user by id.

## Project Endpoints

### `POST /projects`

Create a new project.

Request body:

```json
{
  "title": "Website Redesign",
  "description": "Improve the landing page and dashboard UX"
}
```

Notes:

- The authenticated user becomes project owner
- The authenticated user is added to the members list
- Three default boards are created automatically

### `GET /projects`

Get projects visible to the authenticated user.

Query params:

- `search`
- `page`
- `limit`

Example:

```text
GET /projects?search=website&page=1&limit=20
```

### `GET /projects/:id`

Get a single project with populated owner, members, board list, and task count.

### `PUT /projects/:id`

Update a project. Only the project owner can update.

Request body:

```json
{
  "title": "Updated Project Title",
  "description": "Updated project description"
}
```

### `DELETE /projects/:id`

Delete a project. Only the project owner can delete.

Also deletes related boards, tasks, and comments.

### `POST /projects/:id/invite`

Invite a member to a project. Only the project owner can invite.

Request body using email:

```json
{
  "email": "member@example.com"
}
```

Request body using user id:

```json
{
  "userId": "user_object_id"
}
```

## Board Endpoints

### `POST /boards`

Create a board manually.

Request body:

```json
{
  "title": "QA Review",
  "status": "in-progress",
  "projectId": "project_object_id",
  "order": 4
}
```

Allowed `status` values:

- `todo`
- `in-progress`
- `done`

### `GET /boards/:projectId`

Get all boards for a project with tasks grouped inside each board.

### `PUT /boards/:id`

Update a board.

Request body:

```json
{
  "title": "In Review",
  "status": "in-progress",
  "order": 2
}
```

### `DELETE /boards/:id`

Delete a board.

Notes:

- Only the project owner can delete a board
- The board must not contain tasks

## Task Endpoints

### `POST /tasks`

Create a task.

Request body:

```json
{
  "title": "Implement login page",
  "description": "Build the login form and API integration",
  "priority": "high",
  "dueDate": "2026-04-15",
  "assignedTo": "user_object_id",
  "boardId": "board_object_id",
  "projectId": "project_object_id"
}
```

Allowed `priority` values:

- `low`
- `medium`
- `high`

Notes:

- Task status is derived from the selected board status
- Assigned user must be part of the project

### `GET /tasks`

Get filtered tasks available to the authenticated user.

Query params:

- `projectId`
- `status`
- `priority`
- `assignedTo`
- `boardId`
- `dueDate`
- `search`
- `page`
- `limit`

Example:

```text
GET /tasks?projectId=project_id&status=todo&priority=high&search=login&page=1&limit=10
```

### `PUT /tasks/:id`

Update a task.

Request body example:

```json
{
  "title": "Refine login page",
  "description": "Add validation and better empty states",
  "priority": "medium",
  "dueDate": "2026-04-18",
  "assignedTo": "user_object_id",
  "boardId": "board_object_id"
}
```

Notes:

- Updating `boardId` also updates the task status to match the target board
- Sending `status` directly also maps the task to the matching board status in that project

### `DELETE /tasks/:id`

Delete a task and its comments.

## Comment Endpoints

### `POST /comments`

Add a comment to a task.

Request body:

```json
{
  "taskId": "task_object_id",
  "text": "The login page UI is complete and ready for review."
}
```

### `GET /comments/:taskId`

Get comments for a single task in ascending creation order.

## Pagination Meta

Endpoints that support pagination return a `meta` object like this:

```json
{
  "meta": {
    "total": 24,
    "page": 1,
    "limit": 10,
    "totalPages": 3
  }
}
```

## Common Status Codes

- `200` - success
- `201` - created successfully
- `400` - validation error or invalid request
- `401` - authentication required or invalid token
- `403` - forbidden action
- `404` - resource not found
- `409` - duplicate/conflict
- `500` - internal server error
