import React, { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, Calendar, User as UserIcon, Eye } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { getTasks, createTask, updateTask, deleteTask, getUsers, getProjects } from '../lib/storage';
import { getAuthUser, isAdmin } from '../lib/auth';
import { Task, TaskStatus, TaskPriority } from '../lib/types';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function TasksPage() {
  const user = getAuthUser();
  const isAdminUser = isAdmin();
  const allTasks = getTasks();
  const users = getUsers();
  const projects = getProjects();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    project: 'all',
    search: '',
  });
  
  // Фильтрация задач
  const tasks = useMemo(() => {
    let filtered = allTasks;
    
    if (!isAdminUser) {
      filtered = filtered.filter(t => t.assignee_id === user?.id || t.created_by === user?.id);
    }
    
    if (filters.status !== 'all') {
      filtered = filtered.filter(t => t.status === filters.status);
    }
    
    if (filters.priority !== 'all') {
      filtered = filtered.filter(t => t.priority === filters.priority);
    }
    
    if (filters.project !== 'all') {
      filtered = filtered.filter(t => t.project_id === filters.project);
    }
    
    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(t => 
        t.title.toLowerCase().includes(search) ||
        t.description.toLowerCase().includes(search)
      );
    }
    
    return filtered.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [allTasks, isAdminUser, user, filters]);
  
  const handleCreateTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };
  
  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };
  
  const handleViewTask = (task: Task) => {
    setViewingTask(task);
  };
  
  const handleDeleteTask = (taskId: string) => {
    if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
      deleteTask(taskId);
      window.location.reload();
    }
  };
  
  const canEditTask = (task: Task) => {
    if (isAdminUser) return true;
    return task.assignee_id === user?.id || task.created_by === user?.id;
  };
  
  const statusOptions = [
    { value: 'all', label: 'Все статусы' },
    { value: 'planned', label: 'Планируется' },
    { value: 'in_progress', label: 'В работе' },
    { value: 'testing', label: 'Тестирование' },
    { value: 'done', label: 'Выполнено' },
  ];
  
  const priorityOptions = [
    { value: 'all', label: 'Все приоритеты' },
    { value: 'low', label: 'Низкий' },
    { value: 'medium', label: 'Средний' },
    { value: 'high', label: 'Высокий' },
  ];
  
  const projectOptions = [
    { value: 'all', label: 'Все проекты' },
    ...projects.map(p => ({ value: p.id, label: p.name })),
  ];
  
  const getStatusBadge = (status: TaskStatus) => {
    const variants = {
      planned: { variant: 'default' as const, label: 'Планируется' },
      in_progress: { variant: 'info' as const, label: 'В работе' },
      testing: { variant: 'warning' as const, label: 'Тестирование' },
      done: { variant: 'success' as const, label: 'Выполнено' },
    };
    return variants[status];
  };
  
  const getPriorityBadge = (priority: TaskPriority) => {
    const variants = {
      low: { variant: 'default' as const, label: 'Низкий' },
      medium: { variant: 'warning' as const, label: 'Средний' },
      high: { variant: 'danger' as const, label: 'Высокий' },
    };
    return variants[priority];
  };
  
  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Задачи</h1>
          <Button onClick={handleCreateTask}>
            <Plus className="w-5 h-5 mr-2" />
            <span className="hidden sm:inline">Создать задачу</span>
            <span className="sm:hidden">Создать</span>
          </Button>
        </div>
        
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 md:gap-4">
          <div className="relative md:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск задач..."
              className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          
          <Select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            options={statusOptions}
          />
          
          <Select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            options={priorityOptions}
          />
          
          <Select
            value={filters.project}
            onChange={(e) => setFilters({ ...filters, project: e.target.value })}
            options={projectOptions}
          />
        </div>
        
        <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
          Найдено задач: {tasks.length}
        </div>
      </div>
      
      {tasks.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Задач не найдено</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasks.map(task => {
            const assignee = users.find(u => u.id === task.assignee_id);
            const statusBadge = getStatusBadge(task.status);
            
            return (
              <Card 
                key={task.id} 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleViewTask(task)}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                      <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-white truncate">
                        {task.title}
                      </h3>
                      <Badge variant={statusBadge.variant} className="self-start sm:self-auto">
                        {statusBadge.label}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {format(parseISO(task.start_date), 'dd.MM.yy')} - {format(parseISO(task.end_date), 'dd.MM.yy')}
                        </span>
                      </div>
                      
                      {assignee && (
                        <div className="flex items-center gap-2">
                          <UserIcon className="w-4 h-4" />
                          <span>{assignee.name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {canEditTask(task) && (
                    <div className="flex items-center gap-2 self-end sm:self-auto" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditTask(task);
                        }}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTask(task.id);
                        }}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      
      {isModalOpen && (
        <TaskFormModal
          task={editingTask}
          onClose={() => setIsModalOpen(false)}
        />
      )}
      
      {viewingTask && (
        <TaskDetailModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
          onEdit={() => {
            setEditingTask(viewingTask);
            setViewingTask(null);
            setIsModalOpen(true);
          }}
        />
      )}
    </div>
  );
}

interface TaskDetailModalProps {
  task: Task;
  onClose: () => void;
  onEdit: () => void;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, onClose, onEdit }) => {
  const users = getUsers();
  const projects = getProjects();
  const user = getAuthUser();
  const isAdminUser = isAdmin();
  
  const project = projects.find(p => p.id === task.project_id);
  const assignee = users.find(u => u.id === task.assignee_id);
  const creator = users.find(u => u.id === task.created_by);
  
  const canEdit = isAdminUser || task.assignee_id === user?.id || task.created_by === user?.id;
  
  const getStatusBadge = (status: TaskStatus) => {
    const variants = {
      planned: { variant: 'default' as const, label: 'Планируется' },
      in_progress: { variant: 'info' as const, label: 'В работе' },
      testing: { variant: 'warning' as const, label: 'Тестирование' },
      done: { variant: 'success' as const, label: 'Выполнено' },
    };
    return variants[status];
  };
  
  const getPriorityBadge = (priority: TaskPriority) => {
    const variants = {
      low: { variant: 'default' as const, label: 'Низкий' },
      medium: { variant: 'warning' as const, label: 'Средний' },
      high: { variant: 'danger' as const, label: 'Высокий' },
    };
    return variants[priority];
  };
  
  const statusBadge = getStatusBadge(task.status);
  const priorityBadge = getPriorityBadge(task.priority);
  
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Детали задачи"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Закрыть
          </Button>
          {canEdit && (
            <Button onClick={onEdit}>
              <Edit2 className="w-4 h-4 mr-2" />
              Редактировать
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-6">
        {/* Title and Badges */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            {task.title}
          </h2>
          <div className="flex flex-wrap gap-2">
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            <Badge variant={priorityBadge.variant}>{priorityBadge.label}</Badge>
            {task.tags.map(tag => (
              <Badge key={tag} variant="default">{tag}</Badge>
            ))}
          </div>
        </div>
        
        {/* Description */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Описание</h3>
          <p className="text-gray-900 dark:text-white">{task.description}</p>
        </div>
        
        {/* Project and Client */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Проект</h3>
            <p className="text-gray-900 dark:text-white">{project?.name || 'Не указан'}</p>
            {project?.client_organization && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Заказчик: {project.client_organization}
              </p>
            )}
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Исполнитель</h3>
            <div className="flex items-center gap-2">
              {assignee && <Avatar name={assignee.name} size="sm" />}
              <div>
                <p className="text-gray-900 dark:text-white">{assignee?.name || 'Не назначен'}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{assignee?.position}</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Dates and Duration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Дата начала</h3>
            <p className="text-gray-900 dark:text-white">
              {format(parseISO(task.start_date), 'dd MMMM yyyy', { locale: ru })}
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Дата окончания</h3>
            <p className="text-gray-900 dark:text-white">
              {format(parseISO(task.end_date), 'dd MMMM yyyy', { locale: ru })}
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Длительность</h3>
            <p className="text-gray-900 dark:text-white">{task.duration_days} дней</p>
          </div>
        </div>
        
        {/* Hours */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Оценка времени</h3>
            <p className="text-gray-900 dark:text-white">{task.estimated_hours} часов</p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Фактически затрачено</h3>
            <p className="text-gray-900 dark:text-white">{task.actual_hours} часов</p>
          </div>
        </div>
        
        {/* Creator */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Создатель</h3>
          <p className="text-gray-900 dark:text-white">{creator?.name || 'Неизвестно'}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {format(parseISO(task.created_at), 'dd MMMM yyyy, HH:mm', { locale: ru })}
          </p>
        </div>
      </div>
    </Modal>
  );
};

interface TaskFormModalProps {
  task: Task | null;
  onClose: () => void;
}

const TaskFormModal: React.FC<TaskFormModalProps> = ({ task, onClose }) => {
  const user = getAuthUser();
  const users = getUsers();
  const projects = getProjects();
  
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'planned',
    priority: task?.priority || 'medium',
    project_id: task?.project_id || '',
    assignee_id: task?.assignee_id || '',
    start_date: task?.start_date || '',
    end_date: task?.end_date || '',
    estimated_hours: task?.estimated_hours || 0,
    actual_hours: task?.actual_hours || 0,
    tags: task?.tags || [] as string[],
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const startDate = new Date(formData.start_date);
    const endDate = new Date(formData.end_date);
    const duration_days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (task) {
      updateTask(task.id, { ...formData, duration_days });
    } else {
      createTask({
        ...formData,
        duration_days,
        created_by: user?.id || '',
      });
    }
    
    window.location.reload();
  };
  
  const statusOptions = [
    { value: 'planned', label: 'Планируется' },
    { value: 'in_progress', label: 'В работе' },
    { value: 'testing', label: 'Тестирование' },
    { value: 'done', label: 'Выполнено' },
  ];
  
  const priorityOptions = [
    { value: 'low', label: 'Низкий' },
    { value: 'medium', label: 'Средний' },
    { value: 'high', label: 'Высокий' },
  ];
  
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={task ? 'Редактировать задачу' : 'Создать задачу'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Отмена
          </Button>
          <Button onClick={handleSubmit}>
            {task ? 'Сохранить' : 'Создать'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Название задачи"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Описание
          </label>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Статус"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as TaskStatus })}
            options={statusOptions}
          />
          
          <Select
            label="Приоритет"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value as TaskPriority })}
            options={priorityOptions}
          />
        </div>
        
        <Select
          label="Проект"
          value={formData.project_id}
          onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
          options={[
            { value: '', label: 'Выберите проект' },
            ...projects.map(p => ({ value: p.id, label: p.name })),
          ]}
          required
        />
        
        <Select
          label="Исполнитель"
          value={formData.assignee_id}
          onChange={(e) => setFormData({ ...formData, assignee_id: e.target.value })}
          options={[
            { value: '', label: 'Выберите исполнителя' },
            ...users.map(u => ({ value: u.id, label: u.name })),
          ]}
          required
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Дата начала"
            type="date"
            value={formData.start_date}
            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            required
          />
          
          <Input
            label="Дата окончания"
            type="date"
            value={formData.end_date}
            onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
            required
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Оценка времени (часы)"
            type="number"
            min="0"
            value={formData.estimated_hours}
            onChange={(e) => setFormData({ ...formData, estimated_hours: Number(e.target.value) })}
          />
          
          <Input
            label="Фактическое время (часы)"
            type="number"
            min="0"
            value={formData.actual_hours}
            onChange={(e) => setFormData({ ...formData, actual_hours: Number(e.target.value) })}
          />
        </div>
      </form>
    </Modal>
  );
};