# Техническое задание для Backend разработки PM-Table

## Оглавление
1. [Общее описание](#общее-описание)
2. [Технологический стек](#технологический-стек)
3. [Структура базы данных](#структура-базы-данных)
4. [API Endpoints](#api-endpoints)
5. [Система авторизации](#система-авторизации)
6. [Система ролей и доступа](#система-ролей-и-доступа)
7. [Дополнительные требования](#дополнительные-требования)

---

## Общее описание

PM-Table - это система управления проектами с Google OAuth авторизацией и двухуровневой системой ролей (Администратор/Пользователь). Система работает с тремя основными сущностями: **Пользователи (Users)**, **Проекты (Projects)** и **Задачи (Tasks)**.

### Основные функции:
- Google OAuth 2.0 авторизация
- Управление проектами и задачами
- Канбан-доска с drag-and-drop
- Диаграмма Ганта с визуализацией временных линий
- Управление командой (только для администраторов)
- Статистика и дашборды
- Система прав доступа на основе ролей

---

## Технологический стек

**Backend:**
- **Node.js** с Express.js или **FastAPI** (Python)
- **PostgreSQL** - основная БД
- **Adminer** - для управления БД через веб-интерфейс
- **JWT** - для токенов авторизации
- **Passport.js** (Node.js) или **Authlib** (Python) - для Google OAuth

**Библиотеки и зависимости:**
- `bcrypt` / `bcryptjs` - хеширование паролей (на будущее)
- `jsonwebtoken` - работа с JWT
- `passport-google-oauth20` - Google OAuth стратегия
- `pg` / `psycopg2` - PostgreSQL драйвер
- `dotenv` - переменные окружения
- `cors` - CORS политики
- `helmet` - безопасность HTTP заголовков

---

## Структура базы данных

### Таблицы PostgreSQL

#### 1. Таблица `users`
Хранит информацию о пользователях системы.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'user')),
    position VARCHAR(255),
    avatar TEXT,
    google_id VARCHAR(255) UNIQUE, -- ID из Google OAuth
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_google_id ON users(google_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);
```

**Поля:**
- `id` - уникальный идентификатор (UUID)
- `email` - email пользователя (уникальный, NOT NULL)
- `name` - полное имя
- `role` - роль: `'admin'` или `'user'`
- `position` - должность (например, "Frontend разработчик")
- `avatar` - URL аватара (может быть Google avatar URL)
- `google_id` - ID пользователя из Google OAuth (уникальный)
- `is_active` - статус активности (для мягкого удаления)
- `created_at` - дата создания
- `updated_at` - дата последнего обновления

---

#### 2. Таблица `projects`
Хранит информацию о проектах.

```sql
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL CHECK (status IN ('active', 'completed', 'archived')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    budget NUMERIC(12, 2) DEFAULT 0,
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    client_organization VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_start_date ON projects(start_date);
CREATE INDEX idx_projects_end_date ON projects(end_date);
```

**Поля:**
- `id` - уникальный идентификатор (UUID)
- `name` - название проекта (NOT NULL)
- `description` - описание проекта
- `status` - статус: `'active'`, `'completed'`, `'archived'`
- `start_date` - дата начала проекта
- `end_date` - дата окончания проекта
- `budget` - бюджет проекта (рубли)
- `progress` - прогресс выполнения (0-100%)
- `owner_id` - ID владельца проекта (FK → users)
- `client_organization` - организация-заказчик
- `created_at` - дата создания
- `updated_at` - дата последнего обновления

---

#### 3. Таблица `project_team_members`
Связывающая таблица для команды проекта (many-to-many).

```sql
CREATE TABLE project_team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(project_id, user_id)
);

-- Индексы
CREATE INDEX idx_project_team_project_id ON project_team_members(project_id);
CREATE INDEX idx_project_team_user_id ON project_team_members(user_id);
```

**Поля:**
- `id` - уникальный идентификатор (UUID)
- `project_id` - ID проекта (FK → projects)
- `user_id` - ID участника команды (FK → users)
- `joined_at` - дата добавления в команду

---

#### 4. Таблица `tasks`
Хранит информацию о задачах.

```sql
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL CHECK (status IN ('planned', 'in_progress', 'testing', 'done')),
    priority VARCHAR(50) NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_days INTEGER NOT NULL,
    estimated_hours NUMERIC(6, 2) DEFAULT 0,
    actual_hours NUMERIC(6, 2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_assignee_id ON tasks(assignee_id);
CREATE INDEX idx_tasks_created_by ON tasks(created_by);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_start_date ON tasks(start_date);
CREATE INDEX idx_tasks_end_date ON tasks(end_date);
```

**Поля:**
- `id` - уникальный идентификатор (UUID)
- `title` - название задачи (NOT NULL)
- `description` - подробное описание
- `status` - статус: `'planned'`, `'in_progress'`, `'testing'`, `'done'`
- `priority` - приоритет: `'low'`, `'medium'`, `'high'`
- `project_id` - ID проекта (FK → projects)
- `assignee_id` - ID исполнителя (FK → users, может быть NULL)
- `created_by` - ID создателя задачи (FK → users)
- `start_date` - дата начала
- `end_date` - дата окончания (дедлайн)
- `duration_days` - длительность в днях
- `estimated_hours` - оценка времени (часы)
- `actual_hours` - фактически затраченное время (часы)
- `created_at` - дата создания
- `updated_at` - дата последнего обновления

---

#### 5. Таблица `task_tags`
Связывающая таблица для тегов задач.

```sql
CREATE TABLE task_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    tag_name VARCHAR(100) NOT NULL,
    UNIQUE(task_id, tag_name)
);

-- Индексы
CREATE INDEX idx_task_tags_task_id ON task_tags(task_id);
CREATE INDEX idx_task_tags_tag_name ON task_tags(tag_name);
```

**Поля:**
- `id` - уникальный идентификатор (UUID)
- `task_id` - ID задачи (FK → tasks)
- `tag_name` - название тега (например, "frontend", "bug", "feature")

---

#### 6. Таблица `refresh_tokens` (опционально)
Для хранения refresh токенов JWT.

```sql
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Индексы
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);
```

---

### Триггеры для автоматического обновления `updated_at`

```sql
-- Функция для обновления timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггеры для таблиц
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## API Endpoints

### Base URL
```
http://localhost:3000/api/v1  (Node.js)
http://localhost:8000/api/v1  (FastAPI)
```

### Общие заголовки
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

---

### 1. Аутентификация (`/auth`)

#### `GET /auth/google`
Инициирует Google OAuth процесс.

**Response:**
- Редирект на страницу Google OAuth

---

#### `GET /auth/google/callback`
Callback URL для Google OAuth.

**Query params:**
- `code` - authorization code от Google

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Иван Иванов",
    "role": "user",
    "position": "Developer",
    "avatar": "https://lh3.googleusercontent.com/...",
    "is_active": true
  }
}
```

---

#### `POST /auth/refresh`
Обновление access token через refresh token.

**Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

#### `POST /auth/logout`
Выход из системы (удаление refresh token).

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

---

### 2. Пользователи (`/users`)

#### `GET /users/me`
Получить информацию о текущем пользователе.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Иван Иванов",
  "role": "user",
  "position": "Frontend Developer",
  "avatar": "https://...",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

---

#### `PATCH /users/me`
Обновить профиль текущего пользователя.

**Body:**
```json
{
  "name": "Иван Петрович Иванов",
  "position": "Senior Frontend Developer"
}
```

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Иван Петрович Иванов",
  "role": "user",
  "position": "Senior Frontend Developer",
  "avatar": "https://...",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-03-26T12:00:00Z"
}
```

**Примечание:** Email изменить нельзя!

---

#### `GET /users` 🔒 (только для администраторов)
Получить список всех пользователей.

**Query params:**
- `page` (optional) - номер страницы (default: 1)
- `limit` (optional) - количество элементов на странице (default: 50)
- `is_active` (optional) - фильтр по активности (true/false)
- `role` (optional) - фильтр по роли ("admin", "user")

**Response:**
```json
{
  "users": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "name": "Иван Иванов",
      "role": "user",
      "position": "Developer",
      "avatar": "https://...",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 50,
    "pages": 2
  }
}
```

---

#### `GET /users/:id` 🔒 (только для администраторов)
Получить информацию о конкретном пользователе.

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Иван Иванов",
  "role": "user",
  "position": "Developer",
  "avatar": "https://...",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

---

#### `PATCH /users/:id` 🔒 (только для администраторов)
Обновить информацию о пользователе.

**Body:**
```json
{
  "name": "Иван Петрович Иванов",
  "role": "admin",
  "position": "Team Lead",
  "is_active": true
}
```

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Иван Петрович Иванов",
  "role": "admin",
  "position": "Team Lead",
  "avatar": "https://...",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-03-26T12:00:00Z"
}
```

---

#### `DELETE /users/:id` 🔒 (только для администраторов)
Деактивировать пользователя (мягкое удаление).

**Response:**
```json
{
  "message": "User deactivated successfully"
}
```

---

### 3. Проекты (`/projects`)

#### `GET /projects`
Получить список проектов.

**Доступ:**
- **Администратор**: видит все проекты
- **Пользователь**: видит только проекты, где он владелец или участник команды

**Query params:**
- `page` (optional) - номер страницы (default: 1)
- `limit` (optional) - количество элементов (default: 20)
- `status` (optional) - фильтр по статусу ("active", "completed", "archived")
- `owner_id` (optional) - фильтр по владельцу

**Response:**
```json
{
  "projects": [
    {
      "id": "uuid",
      "name": "Редизайн корпоративного сайта",
      "description": "Полное обновление дизайна...",
      "status": "active",
      "start_date": "2024-02-01",
      "end_date": "2024-05-30",
      "budget": 500000,
      "progress": 65,
      "owner_id": "uuid",
      "owner": {
        "id": "uuid",
        "name": "Иван Админов",
        "email": "admin@example.com"
      },
      "team": [
        {
          "id": "uuid",
          "name": "Мария Петрова",
          "email": "user@example.com",
          "position": "Frontend Developer"
        }
      ],
      "client_organization": "ООО ТехноСтрой",
      "created_at": "2024-02-01T00:00:00Z",
      "updated_at": "2024-03-26T12:00:00Z"
    }
  ],
  "pagination": {
    "total": 15,
    "page": 1,
    "limit": 20,
    "pages": 1
  }
}
```

---

#### `GET /projects/:id`
Получить информацию о конкретном проекте.

**Доступ:**
- **Администратор**: доступ ко всем проектам
- **Пользователь**: доступ только если владелец или участник команды

**Response:**
```json
{
  "id": "uuid",
  "name": "Редизайн корпоративного сайта",
  "description": "Полное обновление дизайна...",
  "status": "active",
  "start_date": "2024-02-01",
  "end_date": "2024-05-30",
  "budget": 500000,
  "progress": 65,
  "owner_id": "uuid",
  "owner": {
    "id": "uuid",
    "name": "Иван Админов",
    "email": "admin@example.com",
    "position": "Project Manager"
  },
  "team": [
    {
      "id": "uuid",
      "name": "Мария Петрова",
      "email": "user@example.com",
      "position": "Frontend Developer",
      "joined_at": "2024-02-01T00:00:00Z"
    }
  ],
  "client_organization": "ООО ТехноСтрой",
  "created_at": "2024-02-01T00:00:00Z",
  "updated_at": "2024-03-26T12:00:00Z"
}
```

---

#### `POST /projects`
Создать новый проект.

**Доступ:**
- **Администратор**: может создавать проекты
- **Пользователь**: может создавать проекты (станет владельцем)

**Body:**
```json
{
  "name": "Новый проект",
  "description": "Описание проекта",
  "status": "active",
  "start_date": "2024-04-01",
  "end_date": "2024-12-31",
  "budget": 1000000,
  "progress": 0,
  "team_ids": ["uuid1", "uuid2"],
  "client_organization": "ООО Клиент"
}
```

**Response:**
```json
{
  "id": "uuid",
  "name": "Новый проект",
  "description": "Описание проекта",
  "status": "active",
  "start_date": "2024-04-01",
  "end_date": "2024-12-31",
  "budget": 1000000,
  "progress": 0,
  "owner_id": "uuid",
  "owner": {
    "id": "uuid",
    "name": "Иван Иванов",
    "email": "user@example.com"
  },
  "team": [],
  "client_organization": "ООО Клиент",
  "created_at": "2024-03-26T12:00:00Z",
  "updated_at": "2024-03-26T12:00:00Z"
}
```

---

#### `PATCH /projects/:id`
Обновить проект.

**Доступ:**
- **Администратор**: может обновлять любые проекты
- **Пользователь**: может обновлять только свои проекты (где владелец)

**Body:**
```json
{
  "name": "Обновленное название",
  "description": "Новое описание",
  "status": "completed",
  "progress": 100,
  "budget": 1200000
}
```

**Response:**
```json
{
  "id": "uuid",
  "name": "Обновленное название",
  "description": "Новое описание",
  "status": "completed",
  "start_date": "2024-04-01",
  "end_date": "2024-12-31",
  "budget": 1200000,
  "progress": 100,
  "owner_id": "uuid",
  "owner": {...},
  "team": [...],
  "client_organization": "ООО Клиент",
  "created_at": "2024-03-26T12:00:00Z",
  "updated_at": "2024-03-26T13:00:00Z"
}
```

---

#### `DELETE /projects/:id`
Удалить проект.

**Доступ:**
- **Администратор**: может удалять любые проекты
- **Пользователь**: может удалять только свои проекты

**Response:**
```json
{
  "message": "Project deleted successfully"
}
```

**Примечание:** При удалении проекта каскадно удаляются все связанные задачи и записи в `project_team_members`.

---

#### `POST /projects/:id/team`
Добавить участника в команду проекта.

**Доступ:**
- **Администратор**: может добавлять в любые проекты
- **Пользователь**: может добавлять только в свои проекты (где владелец)

**Body:**
```json
{
  "user_id": "uuid"
}
```

**Response:**
```json
{
  "message": "User added to project team",
  "team": [
    {
      "id": "uuid",
      "name": "Мария Петрова",
      "email": "user@example.com",
      "position": "Frontend Developer",
      "joined_at": "2024-03-26T12:00:00Z"
    }
  ]
}
```

---

#### `DELETE /projects/:id/team/:user_id`
Удалить участника из команды проекта.

**Доступ:**
- **Администратор**: может удалять из любых проектов
- **Пользователь**: может удалять только из своих проектов

**Response:**
```json
{
  "message": "User removed from project team"
}
```

---

### 4. Задачи (`/tasks`)

#### `GET /tasks`
Получить список задач.

**Доступ:**
- **Администратор**: видит все задачи
- **Пользователь**: видит только задачи, где он исполнитель или создатель

**Query params:**
- `page` (optional) - номер страницы (default: 1)
- `limit` (optional) - количество элементов (default: 50)
- `status` (optional) - фильтр по статусу
- `priority` (optional) - фильтр по приоритету
- `project_id` (optional) - фильтр по проекту
- `assignee_id` (optional) - фильтр по исполнителю
- `created_by` (optional) - фильтр по создателю

**Response:**
```json
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Разработка главной страницы",
      "description": "Создать адаптивную главную страницу",
      "status": "in_progress",
      "priority": "high",
      "project_id": "uuid",
      "project": {
        "id": "uuid",
        "name": "Редизайн сайта"
      },
      "assignee_id": "uuid",
      "assignee": {
        "id": "uuid",
        "name": "Мария Петрова",
        "email": "user@example.com"
      },
      "created_by": "uuid",
      "creator": {
        "id": "uuid",
        "name": "Иван Админов"
      },
      "start_date": "2024-03-01",
      "end_date": "2024-03-15",
      "duration_days": 14,
      "estimated_hours": 40,
      "actual_hours": 25,
      "tags": ["frontend", "design"],
      "created_at": "2024-03-01T00:00:00Z",
      "updated_at": "2024-03-26T12:00:00Z"
    }
  ],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 50,
    "pages": 3
  }
}
```

---

#### `GET /tasks/:id`
Получить информацию о конкретной задаче.

**Доступ:**
- **Администратор**: доступ ко всем задачам
- **Пользователь**: доступ только к своим задачам

**Response:**
```json
{
  "id": "uuid",
  "title": "Разработка главной страницы",
  "description": "Создать адаптивную главную страницу с блоками...",
  "status": "in_progress",
  "priority": "high",
  "project_id": "uuid",
  "project": {
    "id": "uuid",
    "name": "Редизайн сайта",
    "status": "active"
  },
  "assignee_id": "uuid",
  "assignee": {
    "id": "uuid",
    "name": "Мария Петрова",
    "email": "user@example.com",
    "position": "Frontend Developer"
  },
  "created_by": "uuid",
  "creator": {
    "id": "uuid",
    "name": "Иван Админов",
    "email": "admin@example.com"
  },
  "start_date": "2024-03-01",
  "end_date": "2024-03-15",
  "duration_days": 14,
  "estimated_hours": 40,
  "actual_hours": 25,
  "tags": ["frontend", "design"],
  "created_at": "2024-03-01T00:00:00Z",
  "updated_at": "2024-03-26T12:00:00Z"
}
```

---

#### `POST /tasks`
Создать новую задачу.

**Доступ:**
- **Администратор**: может создавать задачи в любых проектах
- **Пользователь**: может создавать задачи только в своих проектах

**Body:**
```json
{
  "title": "Новая задача",
  "description": "Подробное описание задачи",
  "status": "planned",
  "priority": "medium",
  "project_id": "uuid",
  "assignee_id": "uuid",
  "start_date": "2024-04-01",
  "end_date": "2024-04-10",
  "estimated_hours": 20,
  "tags": ["backend", "api"]
}
```

**Response:**
```json
{
  "id": "uuid",
  "title": "Новая задача",
  "description": "Подробное описание задачи",
  "status": "planned",
  "priority": "medium",
  "project_id": "uuid",
  "project": {...},
  "assignee_id": "uuid",
  "assignee": {...},
  "created_by": "uuid",
  "creator": {...},
  "start_date": "2024-04-01",
  "end_date": "2024-04-10",
  "duration_days": 9,
  "estimated_hours": 20,
  "actual_hours": 0,
  "tags": ["backend", "api"],
  "created_at": "2024-03-26T12:00:00Z",
  "updated_at": "2024-03-26T12:00:00Z"
}
```

**Примечание:** `duration_days` автоматически вычисляется на backend из `start_date` и `end_date`.

---

#### `PATCH /tasks/:id`
Обновить задачу.

**Доступ:**
- **Администратор**: может обновлять любые задачи
- **Пользователь**: может обновлять только свои задачи (где исполнитель или создатель)

**Body:**
```json
{
  "status": "done",
  "actual_hours": 35,
  "priority": "high"
}
```

**Response:**
```json
{
  "id": "uuid",
  "title": "Новая задача",
  "description": "Подробное описание задачи",
  "status": "done",
  "priority": "high",
  "project_id": "uuid",
  "project": {...},
  "assignee_id": "uuid",
  "assignee": {...},
  "created_by": "uuid",
  "creator": {...},
  "start_date": "2024-04-01",
  "end_date": "2024-04-10",
  "duration_days": 9,
  "estimated_hours": 20,
  "actual_hours": 35,
  "tags": ["backend", "api"],
  "created_at": "2024-03-26T12:00:00Z",
  "updated_at": "2024-03-26T13:00:00Z"
}
```

---

#### `DELETE /tasks/:id`
Удалить задачу.

**Доступ:**
- **Администратор**: может удалять любые задачи
- **Пользователь**: может удалять только свои задачи (где создатель)

**Response:**
```json
{
  "message": "Task deleted successfully"
}
```

---

#### `PATCH /tasks/:id/status`
Быстрое обновление статуса задачи (для Канбан-доски).

**Body:**
```json
{
  "status": "in_progress"
}
```

**Response:**
```json
{
  "id": "uuid",
  "status": "in_progress",
  "updated_at": "2024-03-26T13:00:00Z"
}
```

---

### 5. Статистика и дашборды (`/stats`)

#### `GET /stats/dashboard`
Получить общую статист��ку для дашборда.

**Доступ:**
- **Администратор**: статистика по всем задачам и проектам
- **Пользователь**: статистика только по своим задачам и проектам

**Response:**
```json
{
  "tasks": {
    "total": 150,
    "planned": 30,
    "in_progress": 45,
    "testing": 25,
    "done": 50
  },
  "projects": {
    "total": 15,
    "active": 10,
    "completed": 3,
    "archived": 2
  },
  "users": {
    "total": 25,
    "active": 23
  },
  "upcomingDeadlines": [
    {
      "id": "uuid",
      "title": "Задача с близким дедлайном",
      "end_date": "2024-03-28",
      "status": "in_progress",
      "priority": "high",
      "project": {
        "id": "uuid",
        "name": "Проект А"
      },
      "assignee": {
        "id": "uuid",
        "name": "Мария Петрова"
      }
    }
  ],
  "tasksByProject": [
    {
      "project_id": "uuid",
      "project_name": "Редизайн сайта",
      "task_count": 25
    }
  ]
}
```

---

#### `GET /stats/tasks-by-status`
Статистика задач по статусам.

**Response:**
```json
{
  "data": [
    { "status": "planned", "count": 30 },
    { "status": "in_progress", "count": 45 },
    { "status": "testing", "count": 25 },
    { "status": "done", "count": 50 }
  ]
}
```

---

#### `GET /stats/tasks-by-priority`
Статистика задач по приоритетам.

**Response:**
```json
{
  "data": [
    { "priority": "low", "count": 40 },
    { "priority": "medium", "count": 60 },
    { "priority": "high", "count": 50 }
  ]
}
```

---

## Система авторизации

### Google OAuth 2.0

**Настройка Google Cloud Console:**

1. Создать проект в [Google Cloud Console](https://console.cloud.google.com/)
2. Включить Google+ API
3. Создать OAuth 2.0 Client ID:
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:3000/api/v1/auth/google/callback`
4. Получить `CLIENT_ID` и `CLIENT_SECRET`

---

**Переменные окружения (.env):**

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/pm_table
DB_HOST=localhost
DB_PORT=5432
DB_NAME=pm_table
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/v1/auth/google/callback

# Frontend URL (для редиректов после авторизации)
FRONTEND_URL=http://localhost:5173

# CORS
CORS_ORIGIN=http://localhost:5173
```

---

**Процесс авторизации:**

1. **Пользователь кликает "Войти через Google"** → Frontend редиректит на `GET /api/v1/auth/google`
2. **Backend редиректит на Google OAuth** → Пользователь авторизуется в Google
3. **Google редиректит на callback URL** → `GET /api/v1/auth/google/callback?code=...`
4. **Backend обменивает code на access token** → Получает профиль пользователя от Google
5. **Backend проверяет/создает пользователя в БД:**
   - Если `google_id` существует → авторизация
   - Если нет → создание нового пользователя с ролью `'user'`
6. **Backend генерирует JWT токены** → `access_token` и `refresh_token`
7. **Backend редиректит на Frontend** → `http://localhost:5173/?token=<access_token>&refresh=<refresh_token>`
8. **Frontend сохраняет токены** → `localStorage` или `httpOnly cookies`

---

**Структура JWT токена:**

```javascript
// Payload
{
  "sub": "uuid", // user_id
  "email": "user@example.com",
  "role": "user",
  "iat": 1711451234,
  "exp": 1711454834
}
```

---

**Middleware для проверки авторизации:**

```javascript
// Node.js + Express
const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  const token = authHeader.substring(7);
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { sub, email, role }
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}
```

---

## Система ролей и доступа

### Роли

1. **Admin (Администратор)**
   - Доступ ко всем данным (пользователи, проекты, задачи)
   - Может управлять пользователями (изменять роли, деактивировать)
   - Может создавать/редактировать/удалять любые проекты и задачи
   - Доступ к странице "Администрирование"
   
2. **User (Пользователь)**
   - Доступ только к своим данным:
     - Проекты, где владелец или участник команды
     - Задачи, где исполнитель или создатель
   - Может создавать проекты (становится владельцем)
   - Может управлять только своими проектами
   - Нет доступа к странице "Администрирование"

---

**Middleware для проверки роли:**

```javascript
// Node.js + Express
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
  next();
}

// Использование
app.get('/api/v1/users', authenticate, requireAdmin, getUsers);
```

---

**Проверка прав доступа к ресурсам:**

```javascript
// Пример: проверка доступа к проекту
async function checkProjectAccess(userId, projectId, userRole) {
  if (userRole === 'admin') {
    return true; // Администратор имеет доступ ко всем проектам
  }
  
  // Проверяем, является ли пользователь владельцем или участником команды
  const project = await db.query(`
    SELECT p.id 
    FROM projects p
    LEFT JOIN project_team_members ptm ON p.id = ptm.project_id
    WHERE p.id = $1 
      AND (p.owner_id = $2 OR ptm.user_id = $2)
    LIMIT 1
  `, [projectId, userId]);
  
  return project.rows.length > 0;
}
```

---

## Дополнительные требования

### 1. Валидация данных

Использовать библиотеки валидации:
- **Node.js**: `joi`, `express-validator`, или `zod`
- **FastAPI**: встроенная Pydantic валидация

**Примеры правил валидации:**

- **Email**: валидный email формат
- **Даты**: `end_date` >= `start_date`
- **Статусы**: только допустимые значения enum
- **Бюджет**: неотрицательное число
- **Прогресс**: 0-100%
- **Название проекта/задачи**: минимум 3 символа, максимум 255

---

### 2. Обработка ошибок

**Стандартный формат ошибок:**

```json
{
  "error": "Validation error",
  "message": "End date must be after start date",
  "statusCode": 400,
  "details": {
    "field": "end_date",
    "value": "2024-01-01"
  }
}
```

**Коды ошибок:**
- `400` - Bad Request (невалидные данные)
- `401` - Unauthorized (не авторизован)
- `403` - Forbidden (нет прав доступа)
- `404` - Not Found (ресурс не найден)
- `409` - Conflict (конфликт, например, email уже существует)
- `500` - Internal Server Error

---

### 3. CORS настройки

```javascript
// Node.js + Express
const cors = require('cors');

app.use(cors({
  origin: process.env.FRONTEND_URL, // http://localhost:5173
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

### 4. Логирование

Использовать:
- **Node.js**: `winston`, `pino`, или `morgan`
- **FastAPI**: встроенный `logging` модуль

**Что логировать:**
- Все API запросы (метод, URL, статус, время)
- Ошибки с полным stack trace
- Авторизация (успешные/неудачные попытки)
- Критические операции (удаление, изменение ролей)

---

### 5. Безопасность

**Обязательные меры:**

1. **Helmet.js** (Node.js) - защита HTTP заголовков
2. **Rate limiting** - ограничение частоты запросов (например, 100 req/min)
3. **SQL Injection защита** - использовать параметризованные запросы
4. **XSS защита** - санитизация входных данных
5. **HTTPS** в production (использовать nginx как reverse proxy)
6. **Секреты** - никогда не коммитить `.env` файлы

---

### 6. Тестирование

**Unit тесты:**
- Тестирование бизнес-логики
- Тестирование утилит и хелперов

**Integration тесты:**
- Тестирование API endpoints
- Тестирование работы с БД

**Инструменты:**
- **Node.js**: `jest`, `supertest`
- **FastAPI**: `pytest`, `httpx`

---

### 7. Миграции БД

Использовать:
- **Node.js**: `knex`, `sequelize`, или `prisma` migrations
- **FastAPI**: `alembic` (для SQLAlchemy)

**Пример структуры миграций:**

```
/migrations
  ├── 001_create_users_table.sql
  ├── 002_create_projects_table.sql
  ├── 003_create_tasks_table.sql
  ├── 004_create_project_team_members_table.sql
  └── 005_create_task_tags_table.sql
```

---

### 8. Документация API

**Инструменты:**
- **Node.js**: `swagger-ui-express` + `swagger-jsdoc`
- **FastAPI**: встроенная Swagger UI (доступна на `/docs`)

**URL документации:**
- Swagger UI: `http://localhost:3000/api/docs`
- ReDoc (FastAPI): `http://localhost:8000/redoc`

---

### 9. Seeding данных (Mock данные для разработки)

Создать seed скрипт для заполнения БД тестовыми данными:

```javascript
// seed.js
const mockUsers = [
  {
    email: 'admin@example.com',
    name: 'Иван Админов',
    role: 'admin',
    position: 'Руководитель проектов',
    is_active: true
  },
  // ... остальные пользователи
];

// Запуск: node seed.js
```

---

### 10. Docker (опционально)

**docker-compose.yml для разработки:**

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: pm_table
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  adminer:
    image: adminer
    ports:
      - "8080:8080"
    depends_on:
      - postgres

  backend:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/pm_table
      NODE_ENV: development
    depends_on:
      - postgres
    volumes:
      - .:/app
      - /app/node_modules

volumes:
  postgres_data:
```

**Запуск:**
```bash
docker-compose up -d
```

**Adminer будет доступен:** `http://localhost:8080`

---

## Итоговый чеклист

### База данных
- [ ] Создать базу данных `pm_table` в PostgreSQL
- [ ] Создать таблицу `users`
- [ ] Создать таблицу `projects`
- [ ] Создать таблицу `project_team_members`
- [ ] Создать таблицу `tasks`
- [ ] Создать таблицу `task_tags`
- [ ] Создать таблицу `refresh_tokens` (опционально)
- [ ] Создать индексы для оптимизации запросов
- [ ] Создать триггеры для `updated_at`

### Backend API
- [ ] Настроить Express.js/FastAPI проект
- [ ] Настроить подключение к PostgreSQL
- [ ] Реализовать Google OAuth авторизацию
- [ ] Реализовать JWT токены (access + refresh)
- [ ] Реализовать middleware для аутентификации
- [ ] Реализовать middleware для проверки ролей
- [ ] Реализовать CRUD для пользователей (`/users`)
- [ ] Реализовать CRUD для проектов (`/projects`)
- [ ] Реализовать CRUD для задач (`/tasks`)
- [ ] Реализовать endpoints для статистики (`/stats`)
- [ ] Реализовать управление командой проекта
- [ ] Настроить CORS
- [ ] Настроить валидацию данных
- [ ] Настроить обработку ошибок
- [ ] Настроить логирование
- [ ] Настроить rate limiting
- [ ] Создать seed скрипт для mock-данных
- [ ] Написать API документацию (Swagger)

### Тестирование
- [ ] Написать unit тесты
- [ ] Написать integration тесты для API
- [ ] Протестировать права доступа (admin vs user)

### Деплой (опционально)
- [ ] Настроить Docker контейнеры
- [ ] Настроить CI/CD pipeline
- [ ] Настроить production переменные окружения

---

## Полезные ссылки

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Passport.js Google OAuth](http://www.passportjs.org/packages/passport-google-oauth20/)
- [JWT.io](https://jwt.io/)
- [Adminer](https://www.adminer.org/)

---

**Дата создания:** 26 марта 2026  
**Версия:** 1.0  
**Проект:** PM-Table - Система управления проектами
