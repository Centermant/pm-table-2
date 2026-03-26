import React, { useMemo } from 'react';
import { Link } from 'react-router';
import { 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  FolderKanban,
  Users
} from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { HelpButton } from '../components/HelpButton';
import { getAuthUser, isAdmin } from '../lib/auth';
import { getTasks, getProjects, getUsers } from '../lib/storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function DashboardPage() {
  const user = getAuthUser();
  const isAdminUser = isAdmin();
  const allTasks = getTasks();
  const allProjects = getProjects();
  const allUsers = getUsers();
  
  // Фильтрация данных для обычных пользователей
  const tasks = useMemo(() => {
    if (isAdminUser) return allTasks;
    return allTasks.filter(t => t.assignee_id === user?.id || t.created_by === user?.id);
  }, [allTasks, isAdminUser, user]);
  
  const projects = useMemo(() => {
    if (isAdminUser) return allProjects;
    return allProjects.filter(p => 
      p.owner_id === user?.id || p.team_ids.includes(user?.id || '')
    );
  }, [allProjects, isAdminUser, user]);
  
  // Статистика по задачам
  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'done').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const planned = tasks.filter(t => t.status === 'planned').length;
    const testing = tasks.filter(t => t.status === 'testing').length;
    
    return { total, done, inProgress, planned, testing };
  }, [tasks]);
  
  // Статистика по проектам
  const projectStats = useMemo(() => {
    const active = projects.filter(p => p.status === 'active').length;
    const completed = projects.filter(p => p.status === 'completed').length;
    const archived = projects.filter(p => p.status === 'archived').length;
    
    return { active, completed, archived, total: projects.length };
  }, [projects]);
  
  // Данные для графика задач по статусам
  const taskStatusData = [
    { name: 'Планируется', value: stats.planned, color: '#94a3b8' },
    { name: 'В работе', value: stats.inProgress, color: '#3b82f6' },
    { name: 'Тестируется', value: stats.testing, color: '#f59e0b' },
    { name: 'Выполнено', value: stats.done, color: '#10b981' },
  ];
  
  // Данные для графика задач по проектам
  const tasksByProject = useMemo(() => {
    const projectMap = new Map<string, number>();
    tasks.forEach(task => {
      const count = projectMap.get(task.project_id) || 0;
      projectMap.set(task.project_id, count + 1);
    });
    
    return Array.from(projectMap.entries())
      .map(([projectId, count]) => {
        const project = projects.find(p => p.id === projectId);
        return {
          name: project?.name.slice(0, 20) || 'Неизвестно',
          tasks: count,
        };
      })
      .sort((a, b) => b.tasks - a.tasks)
      .slice(0, 5);
  }, [tasks, projects]);
  
  // Ближайшие дедлайны
  const upcomingDeadlines = useMemo(() => {
    const now = new Date();
    return tasks
      .filter(t => t.status !== 'done')
      .map(t => ({ ...t, deadline: new Date(t.end_date) }))
      .filter(t => t.deadline > now)
      .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
      .slice(0, 5);
  }, [tasks]);
  
  return (
    <div className="p-4 md:p-6 space-y-6">
      <HelpButton content={
        <>
          <p><strong>Главная страница</strong> отображает общую статистику по вашим задачам и проектам.</p>
          <p className="mt-2"><strong>Основные разделы:</strong></p>
          <ul className="list-disc pl-5 mt-1">
            <li>Карточки с цифрами показывают ключевые метрики</li>
            <li>Графики демонстрируют распределение задач</li>
            <li>Секция "Ближайшие дедлайны" показывает задачи, требующие внимания</li>
          </ul>
          {isAdminUser && (
            <p className="mt-2"><strong>Администратор:</strong> Вы видите данные по всей команде.</p>
          )}
          {!isAdminUser && (
            <p className="mt-2"><strong>Пользователь:</strong> Вы видите только свои задачи и проекты.</p>
          )}
        </>
      } />
      
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            Добро пожаловать, {user?.name}!
          </h1>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mt-1">Вот что происходит в ваших проектах</p>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Всего задач</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <CheckCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="text-green-600 dark:text-green-400">✓ {stats.done} выполнено</span>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">В работе</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.inProgress}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="text-yellow-600 dark:text-yellow-400">⏳ {stats.testing} на тестировании</span>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Активных проектов</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{projectStats.active}</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <FolderKanban className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="text-gray-600 dark:text-gray-400">Всего: {projectStats.total}</span>
          </div>
        </Card>
        
        {isAdminUser && (
          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Команда</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{allUsers.length}</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <span className="text-green-600 dark:text-green-400">Активных пользователей</span>
            </div>
          </Card>
        )}
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold mb-4">Задачи по статусам</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={taskStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {taskStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        
        <Card>
          <h3 className="text-lg font-semibold mb-4">Топ-5 проектов по задачам</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={tasksByProject}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="tasks" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      
      {/* Upcoming Deadlines */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Ближайшие дедлайны</h3>
          <Link to="/tasks" className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
            Все задачи →
          </Link>
        </div>
        {upcomingDeadlines.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400 text-center py-8">Нет активных задач с дедлайнами</p>
        ) : (
          <div className="space-y-3">
            {upcomingDeadlines.map(task => {
              const project = projects.find(p => p.id === task.project_id);
              const daysLeft = Math.ceil((task.deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
              
              return (
                <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{task.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{project?.name}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'default'}>
                      {task.priority === 'high' ? 'Высокий' : task.priority === 'medium' ? 'Средний' : 'Низкий'}
                    </Badge>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {daysLeft} {daysLeft === 1 ? 'день' : daysLeft < 5 ? 'дня' : 'дней'}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {task.deadline.toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}