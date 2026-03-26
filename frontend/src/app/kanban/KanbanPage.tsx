import React, { useState, useMemo } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Plus, Filter } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Select } from '../components/Select';
import { HelpButton } from '../components/HelpButton';
import { getTasks, getProjects, getUsers, updateTask } from '../lib/storage';
import { getAuthUser, isAdmin } from '../lib/auth';
import { Task, TaskStatus } from '../lib/types';

const STATUSES: { value: TaskStatus; label: string; color: string }[] = [
  { value: 'planned', label: 'Планируется', color: 'bg-gray-100 dark:bg-gray-700' },
  { value: 'in_progress', label: 'В работе', color: 'bg-blue-100 dark:bg-blue-900/30' },
  { value: 'testing', label: 'Тестирование', color: 'bg-yellow-100 dark:bg-yellow-900/30' },
  { value: 'done', label: 'Выполнено', color: 'bg-green-100 dark:bg-green-900/30' },
];

interface TaskCardProps {
  task: Task;
}

const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  const projects = getProjects();
  const users = getUsers();
  const project = projects.find(p => p.id === task.project_id);
  const assignee = users.find(u => u.id === task.assignee_id);
  
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'TASK',
    item: { id: task.id, currentStatus: task.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));
  
  const priorityColors = {
    low: 'default',
    medium: 'warning',
    high: 'danger',
  } as const;
  
  const priorityLabels = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий',
  };
  
  return (
    <div
      ref={drag}
      className={`bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow cursor-move ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <h4 className="font-medium text-gray-900 dark:text-white mb-2">{task.title}</h4>
      {task.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{task.description}</p>
      )}
      
      <div className="flex items-center justify-between mb-2">
        <Badge variant={priorityColors[task.priority]}>
          {priorityLabels[task.priority]}
        </Badge>
        {project && (
          <span className="text-xs text-gray-600 dark:text-gray-400">{project.name}</span>
        )}
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {assignee && <Avatar name={assignee.name} size="sm" />}
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {new Date(task.end_date).toLocaleDateString('ru-RU')}
        </span>
      </div>
    </div>
  );
};

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  color: string;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ status, title, tasks, color }) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'TASK',
    drop: (item: { id: string; currentStatus: TaskStatus }) => {
      if (item.currentStatus !== status) {
        updateTask(item.id, { status });
        window.location.reload(); // Простое обновление для демо
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));
  
  return (
    <div className="flex-1 min-w-[280px]">
      <div className={`${color} rounded-lg p-3 mb-3`}>
        <h3 className="font-semibold text-gray-900 dark:text-white flex items-center justify-between">
          {title}
          <span className="text-sm font-normal bg-white dark:bg-gray-600 text-gray-900 dark:text-white px-2 py-0.5 rounded">
            {tasks.length}
          </span>
        </h3>
      </div>
      
      <div
        ref={drop}
        className={`space-y-3 min-h-[500px] p-2 rounded-lg ${
          isOver ? 'bg-blue-50 dark:bg-blue-900/30 border-2 border-blue-300 dark:border-blue-500' : 'bg-gray-50 dark:bg-gray-700'
        }`}
      >
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  );
};

export default function KanbanPage() {
  const user = getAuthUser();
  const isAdminUser = isAdmin();
  const allTasks = getTasks();
  const projects = getProjects();
  
  const [selectedProject, setSelectedProject] = useState<string>('all');
  
  // Фильтрация задач
  const filteredTasks = useMemo(() => {
    let tasks = allTasks;
    
    // Фильтр по роли
    if (!isAdminUser) {
      tasks = tasks.filter(t => t.assignee_id === user?.id || t.created_by === user?.id);
    }
    
    // Фильтр по проекту
    if (selectedProject !== 'all') {
      tasks = tasks.filter(t => t.project_id === selectedProject);
    }
    
    return tasks;
  }, [allTasks, isAdminUser, user, selectedProject]);
  
  // Группировка по статусам
  const tasksByStatus = useMemo(() => {
    return STATUSES.map(status => ({
      ...status,
      tasks: filteredTasks.filter(t => t.status === status.value),
    }));
  }, [filteredTasks]);
  
  const projectOptions = [
    { value: 'all', label: 'Все проекты' },
    ...projects.map(p => ({ value: p.id, label: p.name })),
  ];
  
  return (
    <DndProvider backend={HTML5Backend}>
      <div className="p-6">
        <HelpButton content={
          <>
            <p><strong>Канбан-доска</strong> позволяет управлять задачами методом перетаскивания.</p>
            <p className="mt-2"><strong>Как использовать:</strong></p>
            <ul className="list-disc pl-5 mt-1">
              <li>Перетаскивайте задачи между колонками для изменения статуса</li>
              <li>Используйте фильтр по проектам для фокусировки</li>
              <li>Цвета приоритетов: серый (низкий), желтый (средний), красный (высокий)</li>
            </ul>
          </>
        } />
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Канбан-доска</h1>
          
          <div className="flex items-center gap-4">
            <div className="w-64">
              <Select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                options={projectOptions}
              />
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Filter className="w-4 h-4" />
              <span>Всего задач: {filteredTasks.length}</span>
            </div>
          </div>
        </div>
        
        {/* Kanban Board */}
        <div className="flex gap-4 overflow-x-auto pb-4">
          {tasksByStatus.map(column => (
            <KanbanColumn
              key={column.value}
              status={column.value}
              title={column.label}
              tasks={column.tasks}
              color={column.color}
            />
          ))}
        </div>
      </div>
    </DndProvider>
  );
}