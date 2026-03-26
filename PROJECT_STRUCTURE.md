# 📦 Структура проекта PM-Table

## 🎯 Обзор

PM-Table - это современная система управления проектами и задачами с Google OAuth авторизацией, системой ролей и богатым функционалом. Проект построен на React + TypeScript с использованием Tailwind CSS.

**Текущая версия:** 1.0.0 (Demo/MVP)  
**Статус:** Frontend-only с localStorage 

---

## 📁 Структура файлов

```
pm-table/
├── src/
│   ├── app/
│   │   ├── lib/                      # Утилиты и бизнес-логика
│   │   │   ├── auth.ts              # Авторизация и проверка прав
│   │   │   ├── constants.ts         # Константы приложения
│   │   │   ├── hooks.ts             # Переиспользуемые хуки
│   │   │   ├── mockData.ts          # Демо-данные
│   │   │   ├── storage.ts           # Работа с localStorage
│   │   │   ├── types.ts             # TypeScript типы
│   │   │   └── utils.ts             # Вспомогательные функции
│   │   │
│   │   ├── components/              # Общие компоненты
│   │   │   ├── Avatar.tsx           # Аватар пользователя
│   │   │   ├── Badge.tsx            # Статусные метки
│   │   │   ├── Button.tsx           # Универсальная кнопка
│   │   │   ├── Card.tsx             # Карточка контента
│   │   │   ├── Input.tsx            # Поле ввода
│   │   │   ├── MainLayout.tsx       # Основной layout с навигацией
│   │   │   ├── Modal.tsx            # Модальное окно
│   │   │   └── Select.tsx           # Выпадающий список
│   │   │
│   │   ├── login/                   # Страница входа
│   │   │   └── LoginPage.tsx
│   │   │
│   │   ├── dashboard/               # Главная панель
│   │   │   └── DashboardPage.tsx
│   │   │
│   │   ├── kanban/                  # Канбан доска
│   │   │   └── KanbanPage.tsx
│   │   │
│   │   ├── gantt/                   # Диаграмма Ганта
│   │   │   └── GanttPage.tsx
│   │   │
│   │   ├── projects/                # Управление проектами
│   │   │   └── ProjectsPage.tsx
│   │   │
│   │   ├── tasks/                   # Управление задачами
│   │   │   └── TasksPage.tsx
│   │   │
│   │   ├── team/                    # Управление командой (админ)
│   │   │   └── TeamPage.tsx
│   │   │
│   │   ├── settings/                # Настройки пользователя
│   │   │   └── SettingsPage.tsx
│   │   │
│   │   ├── admin/                   # Администрирование (админ)
│   │   │   └── AdminPage.tsx
│   │   │
│   │   ├── routes.tsx               # Конфигурация роутинга
│   │   └── App.tsx                  # Корневой компонент
│   │
│   └── styles/                      # Стили
│       ├── fonts.css
│       ├── index.css
│       ├── tailwind.css
│       └── theme.css
│
├── .env.example                     # Пример переменных окружения
├── .gitignore                       # Git ignore правила
├── API_SPECIFICATION.md             # Спецификация Backend API
├── DATABASE_SCHEMA.md               # Схема базы данных для production
├── GOOGLE_OAUTH_GUIDE.md           # Гайд по интеграции Google OAuth
├── PROJECT_STRUCTURE.md            # Этот файл
├── QUICKSTART.md                    # Быстрый старт
├── README.md                        # Основная документация
├── TODO.md                          # Roadmap для production
├── package.json                     # Зависимости проекта
└── vite.config.ts                  # Конфигурация Vite
```

---

## 🔑 Ключевые файлы

### Конфигурация
- **package.json** - Зависимости и скрипты
- **vite.config.ts** - Настройки Vite
- **.env.example** - Шаблон переменных окружения
- **.gitignore** - Исключения для Git

### Код приложения
- **src/app/App.tsx** - Точка входа React приложения
- **src/app/routes.tsx** - Маршрутизация с защитой по ролям
- **src/app/lib/*** - Вся бизнес-логика и утилиты
- **src/app/components/*** - Переиспользуемые UI компоненты

### Документация
- **README.md** - Основное описание проекта
- **QUICKSTART.md** - Инструкция по быстрому старту
- **TODO.md** - План развития проекта
- **CHANGELOG.md** - История версий

### Для разработчиков
- **CONTRIBUTING.md** - Как внести вклад в проект
- **COMPONENTS_EXAMPLES.md** - Примеры использования
- **API_SPECIFICATION.md** - API для backend
- **DATABASE_SCHEMA.md** - Схема БД для production
- **GOOGLE_OAUTH_GUIDE.md** - Интеграция OAuth

---

## 🎨 Архитектура

### Паттерны

**Структура по фичам (Feature-based)**
- Каждая страница в отдельной папке
- Одна папка = один экран приложения
- Локальные компоненты внутри фичи (если нужно)

**Разделение ответственности**
- `/lib` - бизнес-логика и утилиты
- `/components` - переиспользуемые UI компоненты
- `/[feature]` - компоненты конкретной фичи

### Слои приложения

```
┌─────────────────────────────────┐
│   UI Layer (React Components)   │
├─────────────────────────────────┤
│   Business Logic (lib/)         │
├─────────────────────────────────┤
│   Storage Layer (localStorage)  │
└─────────────────────────────────┘
```

### Поток данных

```
User Action → Component → Storage API → localStorage
                    ↓
              State Update
                    ↓
              Re-render UI
```

---

## 📦 Зависимости

### Основные (Production)

| Пакет | Версия | Назначение |
|-------|--------|------------|
| react | 18.3.1 | UI библиотека |
| react-router | 7.13.0 | Маршрутизация |
| tailwindcss | 4.1.12 | CSS фреймворк |
| react-dnd | 16.0.1 | Drag and Drop |
| recharts | 2.15.2 | Графики |
| date-fns | 3.6.0 | Работа с датами |
| lucide-react | 0.487.0 | Иконки |

### Разработка (Development)

| Пакет | Назначение |
|-------|------------|
| @vitejs/plugin-react | Vite плагин для React |
| typescript | Типизация |
| vite | Сборщик |

---

## 🗂️ Модели данных

### User (Пользователь)
```typescript
{
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  position: string;
  avatar?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
```

### Project (Проект)
```typescript
{
  id: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'archived';
  start_date: string;
  end_date: string;
  budget: number;
  progress: number; // 0-100
  owner_id: string;
  team_ids: string[];
  created_at: string;
  updated_at: string;
}
```

### Task (Задача)
```typescript
{
  id: string;
  title: string;
  description: string;
  status: 'planned' | 'in_progress' | 'testing' | 'done';
  priority: 'low' | 'medium' | 'high';
  project_id: string;
  assignee_id: string;
  created_by: string;
  start_date: string;
  end_date: string;
  duration_days: number;
  tags: string[];
  estimated_hours: number;
  actual_hours: number;
  created_at: string;
  updated_at: string;
}
```

---

## 🎯 Функциональные модули

### Авторизация (`/login`)
- Демо-выбор пользователя
- Сохранение сессии в localStorage
- Перенаправление на главную после входа

### Главная панель (`/dashboard`)
- Статистика по задачам и проектам
- Графики (pie chart, bar chart)
- Список ближайших дедлайнов
- Фильтрация по правам доступа

### Канбан (`/kanban`)
- 4 колонки статусов
- Drag-and-drop задач между колонками
- Фильтрация по проектам
- Автообновление статуса

### Диаграмма Ганта (`/gantt`)
- Временная шкала задач
- Визуализация длительности
- Цветовая индикация статусов
- Фильтрация по проектам

### Проекты (`/projects`)
- CRUD операции (админ)
- Карточный вид проектов
- Прогресс бар
- Команда проекта

### Задачи (`/tasks`)
- Создание/редактирование задач
- Фильтры (статус, приоритет, проект)
- Поиск по названию/описанию
- Назначение исполнителей

### Команда (`/team`) - Только админ
- Список пользователей
- Статистика по пользователю
- Управление ролями
- Активация/деактивация

### Настройки (`/settings`)
- Профиль пользователя
- Уведомления
- Безопасность
- Внешний вид

### Администрирование (`/admin`) - Только админ
- Системная информация
- Статистика
- Журнал аудита
- Экспорт/импорт данных

---

## 🔒 Безопасность

### Защита роутов
- PrivateRoute - только авторизованные
- AdminRoute - только администраторы
- Автоматический редирект на /login

### Фильтрация данных
- Обычные пользователи видят только свои данные
- Администраторы видят все данные
- Проверка прав на уровне функций

### Планы на production
- JWT токены в HTTP-only cookies
- Row Level Security в БД
- CSRF protection
- Rate limiting
- Валидация всех входных данных

---

## 🚀 Дальнейшее развитие

### Ближайшие планы (MVP → v1.0)
1. Backend API интеграция
2. Google OAuth авторизация
3. PostgreSQL база данных
4. Real-time обновления
5. Email уведомления

### Долгосрочные планы (v1.x → v2.0)
1. Комментарии и вложения
2. Time tracking
3. Отчеты и аналитика
4. Мобильное приложение
5. Интеграции (Slack, Jira, etc.)

Подробнее см. **TODO.md**

---

## 📚 Дополнительные ресурсы

### Внутренняя документация
- [README.md](./README.md) - Основная документация
- [QUICKSTART.md](./QUICKSTART.md) - Быстрый старт
- [COMPONENTS_EXAMPLES.md](./COMPONENTS_EXAMPLES.md) - Примеры кода

### Для production
- [API_SPECIFICATION.md](./API_SPECIFICATION.md) - API спецификация
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) - Схема БД
- [GOOGLE_OAUTH_GUIDE.md](./GOOGLE_OAUTH_GUIDE.md) - OAuth интеграция

### Для контрибьюторов
- [CONTRIBUTING.md](./CONTRIBUTING.md) - Как внести вклад
- [TODO.md](./TODO.md) - Что нужно сделать
- [CHANGELOG.md](./CHANGELOG.md) - История изменений

---

## 🎓 Обучающие материалы

### Начинающим
1. Прочитайте README.md
2. Следуйте QUICKSTART.md
3. Изучите COMPONENTS_EXAMPLES.md
4. Экспериментируйте с кодом

### Продвинутым
1. Изучите архитектуру в PROJECT_STRUCTURE.md
2. Ознакомьтесь с TODO.md для понимания roadmap
3. Читайте API_SPECIFICATION.md для backend интеграции
4. Изучите DATABASE_SCHEMA.md для работы с БД

### Контрибьюторам
1. Прочитайте CONTRIBUTING.md
2. Следуйте стилю кода
3. Пишите тесты (когда они появятся)
4. Создавайте качественные PR

---

## 📊 Метрики проекта

### Текущее состояние
- **Файлов кода:** ~30
- **Компонентов:** 8 общих + 8 страниц
- **Строк кода:** ~5000
- **Документации:** 12 файлов
- **Тестов:** 0 (планируется)

### Покрытие функционала
- ✅ Авторизация (демо)
- ✅ Управление проектами
- ✅ Управление задачами
- ✅ Канбан доска
- ✅ Диаграмма Ганта
- ✅ Управление командой
- ✅ Настройки
- ✅ Администрирование
- ❌ Backend API
- ❌ Real-time updates
- ❌ Тесты

---

**Версия документа:** 1.0  
**Последнее обновление:** 26 марта 2024  
**Автор:** PM-Table Team
