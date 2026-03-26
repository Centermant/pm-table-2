import React, { useState, useMemo } from 'react';
import { Plus, Edit2, Crown, Search, Calendar, CheckCircle, Clock, Building2 } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { MonthYearPicker } from '../components/MonthYearPicker';
import { HelpButton } from '../components/HelpButton';
import { getUsers, updateUser, createUser, getTasks, getProjects } from '../lib/storage';
import { User, UserRole, Task } from '../lib/types';
import { format, parseISO, setYear, setMonth } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function TeamPage() {
  const allUsers = getUsers();
  const tasks = getTasks();
  const projects = getProjects();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingUserStats, setViewingUserStats] = useState<string | null>(null);
  
  const users = allUsers.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.position.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const handleCreateUser = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };
  
  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };
  
  const handleViewStats = (userId: string) => {
    setViewingUserStats(userId);
  };
  
  const getUserStats = (userId: string) => {
    const userTasks = tasks.filter(t => t.assignee_id === userId);
    const userProjects = projects.filter(p => 
      p.owner_id === userId || p.team_ids.includes(userId)
    );
    
    return {
      totalTasks: userTasks.length,
      completedTasks: userTasks.filter(t => t.status === 'done').length,
      activeTasks: userTasks.filter(t => t.status !== 'done').length,
      projects: userProjects.length,
    };
  };
  
  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Команда</h1>
            <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mt-1">Управление пользователями системы</p>
          </div>
          <Button onClick={handleCreateUser}>
            <Plus className="w-5 h-5 mr-2" />
            <span className="hidden sm:inline">Добавить пользователя</span>
            <span className="sm:hidden">Добавить</span>
          </Button>
        </div>
        
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Поиск по имени, email или должности..."
            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      
      {users.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-600">Пользователей не найдено</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {users.map(user => {
            const stats = getUserStats(user.id);
            
            return (
              <Card key={user.id} className="relative">
                {user.role === 'admin' && (
                  <div className="absolute top-3 right-3">
                    <Crown className="w-5 h-5 text-yellow-500" />
                  </div>
                )}
                
                <div className="flex flex-col items-center text-center mb-4">
                  <Avatar name={user.name} size="lg" className="mb-3" />
                  <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
                  <p className="text-sm text-gray-600">{user.position}</p>
                  <p className="text-xs text-gray-500 mt-1">{user.email}</p>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Роль:</span>
                    <Badge variant={user.role === 'admin' ? 'warning' : 'default'}>
                      {user.role === 'admin' ? 'Администратор' : 'Пользователь'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Статус:</span>
                    <Badge variant={user.is_active ? 'success' : 'danger'}>
                      {user.is_active ? 'Активен' : 'Деактивирован'}
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-4 pt-4 border-t border-gray-200">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{stats.totalTasks}</p>
                    <p className="text-xs text-gray-600">Всего задач</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{stats.projects}</p>
                    <p className="text-xs text-gray-600">Проектов</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-sm mb-4">
                  <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full"
                      style={{
                        width: stats.totalTasks ? `${(stats.completedTasks / stats.totalTasks) * 100}%` : '0%'
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-600">
                    {stats.completedTasks}/{stats.totalTasks}
                  </span>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleViewStats(user.id)}
                  >
                    <Calendar className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Статистика</span>
                    <span className="sm:hidden">Стат.</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEditUser(user)}
                  >
                    <Edit2 className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Редактировать</span>
                    <span className="sm:hidden">Ред.</span>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      
      {isModalOpen && (
        <UserFormModal
          user={editingUser}
          onClose={() => setIsModalOpen(false)}
        />
      )}
      
      {viewingUserStats && (
        <UserStatsModal
          userId={viewingUserStats}
          onClose={() => setViewingUserStats(null)}
        />
      )}
    </div>
  );
}

interface UserFormModalProps {
  user: User | null;
  onClose: () => void;
}

const UserFormModal: React.FC<UserFormModalProps> = ({ user, onClose }) => {
  const [formData, setFormData] = useState({
    email: user?.email || '',
    name: user?.name || '',
    role: user?.role || 'user',
    position: user?.position || '',
    is_active: user?.is_active ?? true,
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (user) {
      updateUser(user.id, formData);
    } else {
      createUser(formData);
    }
    
    window.location.reload();
  };
  
  const roleOptions = [
    { value: 'user', label: 'Пользователь' },
    { value: 'admin', label: 'Администратор' },
  ];
  
  const statusOptions = [
    { value: 'true', label: 'Активен' },
    { value: 'false', label: 'Деактивирован' },
  ];
  
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={user ? 'Редактировать пользователя' : 'Добавить пользователя'}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Отмена
          </Button>
          <Button onClick={handleSubmit}>
            {user ? 'Сохранить' : 'Добавить'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Имя"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        
        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
        
        <Input
          label="Должность"
          value={formData.position}
          onChange={(e) => setFormData({ ...formData, position: e.target.value })}
          required
        />
        
        <Select
          label="Роль"
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
          options={roleOptions}
        />
        
        <Select
          label="Статус"
          value={formData.is_active ? 'true' : 'false'}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'true' })}
          options={statusOptions}
        />
        
        {formData.role === 'admin' && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Внимание:</strong> Администратор получит полный доступ ко всем функциям системы
            </p>
          </div>
        )}
      </form>
    </Modal>
  );
};

interface UserStatsModalProps {
  userId: string;
  onClose: () => void;
}

const UserStatsModal: React.FC<UserStatsModalProps> = ({ userId, onClose }) => {
  const user = getUsers().find(u => u.id === userId);
  const allTasks = getTasks();
  const allProjects = getProjects();
  
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedOrganization, setSelectedOrganization] = useState<string>('all');
  
  // Получаем список всех организаций из проектов
  const organizations = useMemo(() => {
    const orgs = new Set<string>();
    allProjects.forEach(p => {
      if (p.client_organization) {
        orgs.add(p.client_organization);
      }
    });
    return Array.from(orgs).sort();
  }, [allProjects]);
  
  // Фильтруем завершенные задачи по выбранному месяцу/году и организации
  const filteredTasks = useMemo(() => {
    let tasks = allTasks.filter(t => 
      t.assignee_id === userId && t.status === 'done'
    );
    
    // Фильтр по месяцу/году
    tasks = tasks.filter(t => {
      const endDate = parseISO(t.end_date);
      return endDate.getMonth() === selectedMonth && endDate.getFullYear() === selectedYear;
    });
    
    // Фильтр по организации
    if (selectedOrganization !== 'all') {
      tasks = tasks.filter(t => {
        const project = allProjects.find(p => p.id === t.project_id);
        return project?.client_organization === selectedOrganization;
      });
    }
    
    return tasks;
  }, [allTasks, userId, selectedMonth, selectedYear, selectedOrganization, allProjects]);
  
  // Группировка по организациям для статистики
  const orgStats = useMemo(() => {
    const stats = new Map<string, { tasks: number; hours: number }>();
    
    filteredTasks.forEach(task => {
      const project = allProjects.find(p => p.id === task.project_id);
      const org = project?.client_organization || 'Без организации';
      
      if (!stats.has(org)) {
        stats.set(org, { tasks: 0, hours: 0 });
      }
      
      const current = stats.get(org)!;
      current.tasks++;
      current.hours += task.actual_hours;
    });
    
    return Array.from(stats.entries()).map(([org, data]) => ({
      organization: org,
      ...data,
    })).sort((a, b) => b.hours - a.hours);
  }, [filteredTasks, allProjects]);
  
  const totalTasks = filteredTasks.length;
  const totalHours = filteredTasks.reduce((sum, t) => sum + t.actual_hours, 0);
  
  if (!user) return null;
  
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={`Статистика - ${user.name}`}
      size="lg"
      footer={
        <Button variant="outline" onClick={onClose}>
          Закрыть
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Фильтры */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Период
            </label>
            <MonthYearPicker
              month={selectedMonth}
              year={selectedYear}
              onMonthChange={setSelectedMonth}
              onYearChange={setSelectedYear}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Организация
            </label>
            <select
              value={selectedOrganization}
              onChange={(e) => setSelectedOrganization(e.target.value)}
              className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Все организации</option>
              {organizations.map(org => (
                <option key={org} value={org}>{org}</option>
              ))}
            </select>
          </div>
        </div>
        
        {/* Общая статистика за выбранный период */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="text-center">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalTasks}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Завершено задач</p>
          </Card>
          
          <Card className="text-center">
            <Clock className="w-8 h-8 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalHours}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Часов отработано</p>
          </Card>
        </div>
        
        {/* Статистика по организациям */}
        {selectedOrganization === 'all' && orgStats.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">По организациям</h3>
            <div className="space-y-2">
              {orgStats.map((stat, index) => (
                <Card key={index} className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Building2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <span className="font-medium text-gray-900 dark:text-white truncate">
                        {stat.organization}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="font-semibold text-gray-900 dark:text-white">{stat.tasks}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-blue-500" />
                        <span className="font-semibold text-gray-900 dark:text-white">{stat.hours}</span>
                        <span className="text-gray-600 dark:text-gray-400">ч</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {/* Список задач */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Задачи</h3>
          
          {filteredTasks.length === 0 ? (
            <Card className="text-center py-8">
              <p className="text-gray-600 dark:text-gray-400">Нет завершенных задач за выбранный период</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {filteredTasks.map(task => {
                const taskProject = allProjects.find(p => p.id === task.project_id);
                
                return (
                  <div
                    key={task.id}
                    className="flex items-start justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="font-medium text-gray-900 dark:text-white truncate">
                          {task.title}
                        </h5>
                        <Badge variant="success" className="text-xs flex-shrink-0">
                          Завершено
                        </Badge>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <Building2 className="w-3 h-3" />
                          <span>{taskProject?.name || 'Неизвестный проект'}</span>
                        </div>
                        
                        {taskProject?.client_organization && (
                          <div className="flex items-center gap-1">
                            <span className="text-gray-400">•</span>
                            <span>{taskProject.client_organization}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{format(parseISO(task.end_date), 'dd.MM.yyyy')}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-3 text-right flex-shrink-0">
                      <p className="font-semibold text-gray-900 dark:text-white">{task.actual_hours} ч</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        из {task.estimated_hours} ч
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};