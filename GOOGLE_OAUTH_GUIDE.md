# Google OAuth Integration Guide

## Текущая реализация

В демо-режиме используется простой выбор пользователя из списка. Для production версии необходимо интегрировать Google OAuth 2.0.



## Шаги интеграции

### 1. Установить необходимые пакеты

```bash
npm install @react-oauth/google
```

### 2. Обновить LoginPage.tsx

```tsx
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

export default function LoginPage() {
  const handleGoogleSuccess = async (credentialResponse: any) => {
    // Отправить токен на backend для валидации
    const response = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: credentialResponse.credential }),
    });
    
    const data = await response.json();
    // Сохранить пользователя и перенаправить
    login(data.user.id);
    navigate('/');
  };

  return (
    <GoogleOAuthProvider clientId="x">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Войти через Google</h2>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => console.log('Login Failed')}
          />
        </Card>
      </div>
    </GoogleOAuthProvider>
  );
}
```

### 3. Backend API endpoint

Создайте endpoint `/api/auth/google` который:

1. Валидирует Google токен
2. Извлекает данные пользователя (email, name, picture)
3. Создает или обновляет пользователя в БД
4. Генерирует JWT токен
5. Устанавливает HTTP-only cookie
6. Возвращает данные пользователя

```javascript
// Пример Node.js/Express
app.post('/api/auth/google', async (req, res) => {
  const { token } = req.body;
  
  // Валидация токена через Google API
  const ticket = await client.verifyIdToken({
    idToken: token,
    audience: CLIENT_ID,
  });
  
  const payload = ticket.getPayload();
  const { email, name, picture } = payload;
  
  // Поиск или создание пользователя
  let user = await db.users.findOne({ email });
  if (!user) {
    user = await db.users.create({
      email,
      name,
      avatar: picture,
      role: 'user',
      is_active: true,
    });
  }
  
  // Генерация JWT
  const jwtToken = jwt.sign(
    { userId: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
  
  // Установка HTTP-only cookie
  res.cookie('auth_token', jwtToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 дней
  });
  
  res.json({ user });
});
```

### 4. Защита API endpoints

Добавьте middleware для проверки JWT токена:

```javascript
const authMiddleware = (req, res, next) => {
  const token = req.cookies.auth_token;
  
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Использование
app.get('/api/tasks', authMiddleware, async (req, res) => {
  // req.user содержит данные из JWT
  const tasks = await db.tasks.find({ userId: req.user.userId });
  res.json(tasks);
});
```

### 5. Обновить lib/auth.ts

Замените localStorage на API вызовы:

```tsx
export const getAuthUser = async (): Promise<User | null> => {
  try {
    const response = await fetch('/api/auth/me', {
      credentials: 'include', // Отправлять cookies
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error('Auth error:', error);
  }
  return null;
};

export const logout = async (): Promise<void> => {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
};
```

### 6. Проверка прав доступа на backend

```javascript
// Row Level Security для PostgreSQL
CREATE POLICY user_projects ON projects
  FOR SELECT
  USING (
    owner_id = current_user_id() OR
    id IN (SELECT project_id FROM project_members WHERE user_id = current_user_id())
  );

// Или проверка в коде
app.get('/api/projects/:id', authMiddleware, async (req, res) => {
  const project = await db.projects.findById(req.params.id);
  
  // Проверка доступа
  if (req.user.role !== 'admin') {
    if (project.owner_id !== req.user.userId && 
        !project.team_ids.includes(req.user.userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }
  }
  
  res.json(project);
});
```

## Дополнительные настройки Google OAuth

Если нужно добавить другие redirect URIs для тестирования:

1. Перейдите в [Google Cloud Console](https://console.cloud.google.com/)
2. Выберите проект
3. API & Services → Credentials
4. Редактируйте OAuth 2.0 Client ID
5. Добавьте новые Authorized redirect URIs

## Безопасность

- ✅ Используйте HTTPS в production
- ✅ JWT токены только в HTTP-only cookies
- ✅ Валидируйте все входные данные
- ✅ Проверяйте права доступа на backend
- ✅ Используйте CSRF protection
- ✅ Ограничивайте rate limiting
- ✅ Логируйте все действия пользователей
