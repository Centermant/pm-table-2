/**
 * Константы приложения
 */

// Версия приложения
export const APP_VERSION = '1.0.0';
export const APP_NAME = 'PM-Table';

// Storage ключи
export const STORAGE_KEYS = {
  USERS: 'pm-table-users',
  TASKS: 'pm-table-tasks',
  PROJECTS: 'pm-table-projects',
  CURRENT_USER: 'pm-table-current-user',
  THEME: 'pm-table-theme',
  LANGUAGE: 'pm-table-language',
} as const;

// Роли пользователей
export const USER_ROLES = {
  ADMIN: 'admin',
  USER: 'user',
} as const;

// Статусы задач
export const TASK_STATUSES = {
  PLANNED: 'planned',
  IN_PROGRESS: 'in_progress',
  TESTING: 'testing',
  DONE: 'done',
} as const;

// Метки статусов задач
export const TASK_STATUS_LABELS = {
  [TASK_STATUSES.PLANNED]: 'Планируется',
  [TASK_STATUSES.IN_PROGRESS]: 'В работе',
  [TASK_STATUSES.TESTING]: 'Тестирование',
  [TASK_STATUSES.DONE]: 'Выполнено',
} as const;

// Цвета статусов задач
export const TASK_STATUS_COLORS = {
  [TASK_STATUSES.PLANNED]: 'bg-gray-100',
  [TASK_STATUSES.IN_PROGRESS]: 'bg-blue-100',
  [TASK_STATUSES.TESTING]: 'bg-yellow-100',
  [TASK_STATUSES.DONE]: 'bg-green-100',
} as const;

// Приоритеты задач
export const TASK_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const;

// Метки приоритетов задач
export const TASK_PRIORITY_LABELS = {
  [TASK_PRIORITIES.LOW]: 'Низкий',
  [TASK_PRIORITIES.MEDIUM]: 'Средний',
  [TASK_PRIORITIES.HIGH]: 'Высокий',
} as const;

// Цвета приоритетов задач
export const TASK_PRIORITY_COLORS = {
  [TASK_PRIORITIES.LOW]: 'default',
  [TASK_PRIORITIES.MEDIUM]: 'warning',
  [TASK_PRIORITIES.HIGH]: 'danger',
} as const;

// Статусы проектов
export const PROJECT_STATUSES = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
} as const;

// Метки статусов проектов
export const PROJECT_STATUS_LABELS = {
  [PROJECT_STATUSES.ACTIVE]: 'Активный',
  [PROJECT_STATUSES.COMPLETED]: 'Завершен',
  [PROJECT_STATUSES.ARCHIVED]: 'Архивный',
} as const;

// Цвета статусов проектов
export const PROJECT_STATUS_COLORS = {
  [PROJECT_STATUSES.ACTIVE]: 'info',
  [PROJECT_STATUSES.COMPLETED]: 'success',
  [PROJECT_STATUSES.ARCHIVED]: 'default',
} as const;

// Пагинация
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;

// Форматы дат
export const DATE_FORMATS = {
  DISPLAY: 'dd MMM yyyy',
  DISPLAY_LONG: 'dd MMMM yyyy',
  DISPLAY_WITH_TIME: 'dd MMM yyyy HH:mm',
  INPUT: 'yyyy-MM-dd',
  ISO: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
} as const;

// Лимиты
export const LIMITS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_PROJECT_NAME_LENGTH: 255,
  MAX_TASK_NAME_LENGTH: 255,
  MAX_DESCRIPTION_LENGTH: 5000,
  MAX_TAGS_PER_TASK: 10,
  MAX_TEAM_SIZE: 50,
} as const;

// Таймауты
export const TIMEOUTS = {
  DEBOUNCE_SEARCH: 500,
  TOAST_DURATION: 3000,
  API_TIMEOUT: 30000,
} as const;

// Маршруты
export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  KANBAN: '/kanban',
  GANTT: '/gantt',
  PROJECTS: '/projects',
  TASKS: '/tasks',
  TEAM: '/team',
  SETTINGS: '/settings',
  ADMIN: '/admin',
} as const;

// Валидация
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 8,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 50,
} as const;

// Цвета аватаров
export const AVATAR_COLORS = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-yellow-500',
  'bg-indigo-500',
  'bg-red-500',
  'bg-teal-500',
] as const;

// Иконки для типов файлов
export const FILE_TYPE_ICONS = {
  pdf: '📄',
  doc: '📝',
  docx: '📝',
  xls: '📊',
  xlsx: '📊',
  ppt: '📽️',
  pptx: '📽️',
  jpg: '🖼️',
  jpeg: '🖼️',
  png: '🖼️',
  gif: '🖼️',
  zip: '📦',
  rar: '📦',
  txt: '📃',
  default: '📎',
} as const;

// Сообщения об ошибках
export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'Это поле обязательно',
  INVALID_EMAIL: 'Неверный формат email',
  INVALID_DATE: 'Неверный формат даты',
  PASSWORD_TOO_SHORT: `Пароль должен содержать минимум ${VALIDATION.PASSWORD_MIN_LENGTH} символов`,
  USERNAME_TOO_SHORT: `Имя пользователя должно содержать минимум ${VALIDATION.USERNAME_MIN_LENGTH} символов`,
  FILE_TOO_LARGE: `Размер файла не должен превышать ${LIMITS.MAX_FILE_SIZE / (1024 * 1024)}MB`,
  NETWORK_ERROR: 'Ошибка сети. Проверьте подключение к интернету',
  SERVER_ERROR: 'Ошибка сервера. Попробуйте позже',
  UNAUTHORIZED: 'Необходимо войти в систему',
  FORBIDDEN: 'Недостаточно прав для выполнения действия',
  NOT_FOUND: 'Запрашиваемый ресурс не найден',
} as const;

// Сообщения об успехе
export const SUCCESS_MESSAGES = {
  PROJECT_CREATED: 'Проект успешно создан',
  PROJECT_UPDATED: 'Проект успешно обновлен',
  PROJECT_DELETED: 'Проект успешно удален',
  TASK_CREATED: 'Задача успешно создана',
  TASK_UPDATED: 'Задача успешно обновлена',
  TASK_DELETED: 'Задача успешно удалена',
  USER_CREATED: 'Пользователь успешно создан',
  USER_UPDATED: 'Пользователь успешно обновлен',
  PROFILE_UPDATED: 'Профиль успешно обновлен',
  DATA_EXPORTED: 'Данные успешно экспортированы',
  DATA_IMPORTED: 'Данные успешно импортированы',
  COPIED_TO_CLIPBOARD: 'Скопировано в буфер обмена',
} as const;

// Настройки по умолчанию
export const DEFAULT_SETTINGS = {
  THEME: 'light',
  LANGUAGE: 'ru',
  NOTIFICATIONS_ENABLED: true,
  EMAIL_NOTIFICATIONS: true,
  SHOW_COMPLETED_TASKS: false,
  TASKS_PER_PAGE: 20,
} as const;

// API endpoints (для будущего использования)
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/google',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  USERS: {
    LIST: '/users',
    GET: (id: string) => `/users/${id}`,
    CREATE: '/users',
    UPDATE: (id: string) => `/users/${id}`,
    DELETE: (id: string) => `/users/${id}`,
  },
  PROJECTS: {
    LIST: '/projects',
    GET: (id: string) => `/projects/${id}`,
    CREATE: '/projects',
    UPDATE: (id: string) => `/projects/${id}`,
    DELETE: (id: string) => `/projects/${id}`,
  },
  TASKS: {
    LIST: '/tasks',
    GET: (id: string) => `/tasks/${id}`,
    CREATE: '/tasks',
    UPDATE: (id: string) => `/tasks/${id}`,
    DELETE: (id: string) => `/tasks/${id}`,
  },
  STATISTICS: {
    DASHBOARD: '/statistics/dashboard',
    TASKS_BY_STATUS: '/statistics/tasks-by-status',
    TASKS_BY_PROJECT: '/statistics/tasks-by-project',
  },
  ADMIN: {
    AUDIT_LOG: '/admin/audit-log',
    EXPORT: '/admin/export',
    IMPORT: '/admin/import',
  },
} as const;
