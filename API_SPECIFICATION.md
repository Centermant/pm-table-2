# API Specification для Backend

## Базовый URL
```
https://api.pm-table.com/v1
```

## Аутентификация

Все защищенные endpoints требуют JWT токен в HTTP-only cookie `auth_token`.

### POST /auth/google
Авторизация через Google OAuth

**Request:**
```json
{
  "token": "google_id_token"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Имя Пользователя",
    "role": "user",
    "position": "Frontend Developer",
    "avatar_url": "https://...",
    "is_active": true
  }
}
```

### GET /auth/me
Получить текущего пользователя

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Имя Пользователя",
  "role": "user",
  "position": "Frontend Developer"
}
```

### POST /auth/logout
Выход из системы

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

---

## Users

### GET /users
Получить список пользователей (только для админов)

**Query Parameters:**
- `search` - поиск по имени/email
- `role` - фильтр по роли (admin/user)
- `is_active` - фильтр по активности

**Response:**
```json
{
  "users": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "name": "Имя",
      "role": "user",
      "position": "Должность",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 10
}
```

### GET /users/:id
Получить пользователя по ID

### PUT /users/:id
Обновить пользователя (только админ)

**Request:**
```json
{
  "name": "Новое имя",
  "position": "Новая должность",
  "role": "admin",
  "is_active": true
}
```

### POST /users
Создать пользователя (только админ)

### DELETE /users/:id
Деактивировать пользователя (только админ)

---

## Projects

### GET /projects
Получить список проектов

**Query Parameters:**
- `status` - фильтр по статусу (active/completed/archived)
- `owner_id` - фильтр по владельцу

**Response:**
```json
{
  "projects": [
    {
      "id": "uuid",
      "name": "Название проекта",
      "description": "Описание",
      "status": "active",
      "start_date": "2024-01-01",
      "end_date": "2024-12-31",
      "budget": 1000000,
      "progress": 50,
      "owner_id": "uuid",
      "team_ids": ["uuid1", "uuid2"],
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T00:00:00Z"
    }
  ],
  "total": 5
}
```

### GET /projects/:id
Получить проект по ID

**Response:**
```json
{
  "id": "uuid",
  "name": "Название проекта",
  "description": "Описание",
  "status": "active",
  "start_date": "2024-01-01",
  "end_date": "2024-12-31",
  "budget": 1000000,
  "progress": 50,
  "owner": {
    "id": "uuid",
    "name": "Владелец",
    "email": "owner@example.com"
  },
  "team": [
    {
      "id": "uuid",
      "name": "Участник",
      "email": "member@example.com"
    }
  ],
  "tasks_count": 15
}
```

### POST /projects
Создать проект (только админ)

**Request:**
```json
{
  "name": "Название проекта",
  "description": "Описание",
  "status": "active",
  "start_date": "2024-01-01",
  "end_date": "2024-12-31",
  "budget": 1000000,
  "progress": 0,
  "owner_id": "uuid",
  "team_ids": ["uuid1", "uuid2"]
}
```

### PUT /projects/:id
Обновить проект (только админ или владелец)

### DELETE /projects/:id
Удалить проект (только админ)

---

## Tasks

### GET /tasks
Получить список задач

**Query Parameters:**
- `status` - фильтр по статусу
- `priority` - фильтр по приоритету
- `project_id` - фильтр по проекту
- `assignee_id` - фильтр по исполнителю
- `search` - поиск по названию/описанию
- `start_date` - фильтр по дате начала (от)
- `end_date` - фильтр по дате окончания (до)

**Response:**
```json
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Название задачи",
      "description": "Описание",
      "status": "in_progress",
      "priority": "high",
      "project_id": "uuid",
      "assignee_id": "uuid",
      "created_by": "uuid",
      "start_date": "2024-01-01",
      "end_date": "2024-01-15",
      "duration_days": 14,
      "tags": ["frontend", "urgent"],
      "estimated_hours": 40,
      "actual_hours": 25,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-10T00:00:00Z"
    }
  ],
  "total": 25
}
```

### GET /tasks/:id
Получить задачу по ID

**Response:**
```json
{
  "id": "uuid",
  "title": "Название задачи",
  "description": "Описание",
  "status": "in_progress",
  "priority": "high",
  "project": {
    "id": "uuid",
    "name": "Проект"
  },
  "assignee": {
    "id": "uuid",
    "name": "Исполнитель",
    "email": "assignee@example.com"
  },
  "creator": {
    "id": "uuid",
    "name": "Создатель"
  },
  "start_date": "2024-01-01",
  "end_date": "2024-01-15",
  "duration_days": 14,
  "tags": ["frontend", "urgent"],
  "estimated_hours": 40,
  "actual_hours": 25
}
```

### POST /tasks
Создать задачу

**Request:**
```json
{
  "title": "Название задачи",
  "description": "Описание",
  "status": "planned",
  "priority": "medium",
  "project_id": "uuid",
  "assignee_id": "uuid",
  "start_date": "2024-01-01",
  "end_date": "2024-01-15",
  "duration_days": 14,
  "tags": ["frontend"],
  "estimated_hours": 40
}
```

### PUT /tasks/:id
Обновить задачу

**Request:**
```json
{
  "title": "Новое название",
  "status": "in_progress",
  "actual_hours": 25
}
```

### DELETE /tasks/:id
Удалить задачу (только админ или создатель)

---

## Statistics

### GET /statistics/dashboard
Получить статистику для главной панели

**Response:**
```json
{
  "tasks": {
    "total": 50,
    "planned": 10,
    "in_progress": 20,
    "testing": 5,
    "done": 15
  },
  "projects": {
    "total": 8,
    "active": 5,
    "completed": 2,
    "archived": 1
  },
  "users": {
    "total": 12,
    "active": 11
  },
  "upcoming_deadlines": [
    {
      "task_id": "uuid",
      "title": "Задача",
      "end_date": "2024-04-01",
      "days_left": 5
    }
  ]
}
```

### GET /statistics/tasks-by-status
Статистика задач по статусам

**Response:**
```json
{
  "data": [
    { "status": "planned", "count": 10 },
    { "status": "in_progress", "count": 20 },
    { "status": "testing", "count": 5 },
    { "status": "done", "count": 15 }
  ]
}
```

### GET /statistics/tasks-by-project
Топ проектов по количеству задач

**Response:**
```json
{
  "data": [
    {
      "project_id": "uuid",
      "project_name": "Проект 1",
      "tasks_count": 25
    }
  ]
}
```

---

## Admin

### GET /admin/audit-log
Журнал аудита (только админ)

**Query Parameters:**
- `user_id` - фильтр по пользователю
- `action` - фильтр по действию
- `entity_type` - фильтр по типу сущности
- `from_date` - с даты
- `to_date` - по дату
- `limit` - лимит записей (default: 50)
- `offset` - смещение для пагинации

**Response:**
```json
{
  "logs": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "user_name": "Имя Пользователя",
      "action": "create_project",
      "entity_type": "project",
      "entity_id": "uuid",
      "details": {},
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 150
}
```

### POST /admin/export
Экспорт всех данных (только админ)

**Response:**
```json
{
  "download_url": "https://...",
  "expires_at": "2024-01-01T01:00:00Z"
}
```

### POST /admin/import
Импорт данных (только админ)

**Request:**
```json
{
  "data": {
    "users": [...],
    "projects": [...],
    "tasks": [...]
  }
}
```

---

## Error Responses

Все ошибки возвращаются в следующем формате:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Описание ошибки",
    "details": {}
  }
}
```

### HTTP Status Codes:
- `200` - Успешно
- `201` - Создано
- `400` - Неверный запрос
- `401` - Не авторизован
- `403` - Доступ запрещен
- `404` - Не найдено
- `422` - Ошибка валидации
- `500` - Внутренняя ошибка сервера

### Error Codes:
- `UNAUTHORIZED` - Не авторизован
- `FORBIDDEN` - Доступ запрещен
- `NOT_FOUND` - Не найдено
- `VALIDATION_ERROR` - Ошибка валидации
- `DUPLICATE_EMAIL` - Email уже существует
- `INVALID_CREDENTIALS` - Неверные учетные данные
- `TOKEN_EXPIRED` - Токен истек
