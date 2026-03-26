import React, { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, Users as UsersIcon, Building2 } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Avatar } from '../components/Avatar';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { getProjects, createProject, updateProject, deleteProject, getUsers, getTasks } from '../lib/storage';
import { getAuthUser, isAdmin } from '../lib/auth';
import { Project, ProjectStatus } from '../lib/types';

export default function ProjectsPage() {
  const user = getAuthUser();
  const isAdminUser = isAdmin();
  const allProjects = getProjects();
  const users = getUsers();
  const tasks = getTasks();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  // Фильтрация проектов
  const projects = useMemo(() => {
    let filtered = allProjects;
    
    if (!isAdminUser) {
      filtered = filtered.filter(p => 
        p.owner_id === user?.id || p.team_ids.includes(user?.id || '')
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(p => p.status === filterStatus);
    }
    
    return filtered.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [allProjects, isAdminUser, user, filterStatus]);
  
  const handleCreateProject = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };
  
  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };
  
  const handleDeleteProject = (projectId: string) => {
    if (confirm('Вы уверены, что хотите удалить этот проект?')) {
      deleteProject(projectId);
      window.location.reload();
    }
  };
  
  const statusOptions = [
    { value: 'all', label: 'Все статусы' },
    { value: 'active', label: 'Активные' },
    { value: 'completed', label: 'Завершенные' },
    { value: 'archived', label: 'Архивные' },
  ];
  
  const getStatusBadge = (status: ProjectStatus) => {
    const variants = {
      active: { variant: 'info' as const, label: 'Активный' },
      completed: { variant: 'success' as const, label: 'Завершен' },
      archived: { variant: 'default' as const, label: 'Архивный' },
    };
    return variants[status];
  };
  
  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Проекты</h1>
          {isAdminUser && (
            <Button onClick={handleCreateProject}>
              <Plus className="w-5 h-5 mr-2" />
              <span className="hidden sm:inline">Создать проект</span>
              <span className="sm:hidden">Создать</span>
            </Button>
          )}
        </div>
        
        <div className="w-64">
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            options={statusOptions}
          />
        </div>
      </div>
      
      {projects.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-600">Проектов не найдено</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(project => {
            const owner = users.find(u => u.id === project.owner_id);
            const team = users.filter(u => project.team_ids.includes(u.id));
            const projectTasks = tasks.filter(t => t.project_id === project.id);
            const statusBadge = getStatusBadge(project.status);
            
            return (
              <Card key={project.id} className="flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex-1">
                    {project.name}
                  </h3>
                  {isAdminUser && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEditProject(project)}
                        className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProject(project.id)}
                        className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {project.description}
                </p>
                
                <div className="space-y-3 mb-4">
                  {project.client_organization && (
                    <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                      <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
                        {project.client_organization}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Статус:</span>
                    <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Прогресс:</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{project.progress}%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Задач:</span>
                    <span className="text-sm font-medium">{projectTasks.length}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Бюджет:</span>
                    <span className="text-sm font-medium">
                      {project.budget.toLocaleString('ru-RU')} ₽
                    </span>
                  </div>
                </div>
                
                <div className="mt-auto pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {owner && (
                        <Avatar name={owner.name} size="sm" />
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <UsersIcon className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600">{team.length}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    {new Date(project.start_date).toLocaleDateString('ru-RU')} - {new Date(project.end_date).toLocaleDateString('ru-RU')}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      
      {isModalOpen && (
        <ProjectFormModal
          project={editingProject}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

interface ProjectFormModalProps {
  project: Project | null;
  onClose: () => void;
}

const ProjectFormModal: React.FC<ProjectFormModalProps> = ({ project, onClose }) => {
  const users = getUsers();
  const [formData, setFormData] = useState({
    name: project?.name || '',
    description: project?.description || '',
    status: project?.status || 'active',
    start_date: project?.start_date || '',
    end_date: project?.end_date || '',
    budget: project?.budget || 0,
    progress: project?.progress || 0,
    owner_id: project?.owner_id || '',
    team_ids: project?.team_ids || [] as string[],
    client_organization: project?.client_organization || '',
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (project) {
      updateProject(project.id, formData);
    } else {
      createProject(formData);
    }
    
    window.location.reload();
  };
  
  const statusOptions = [
    { value: 'active', label: 'Активный' },
    { value: 'completed', label: 'Завершен' },
    { value: 'archived', label: 'Архивный' },
  ];
  
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={project ? 'Редактировать проект' : 'Создать проект'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Отмена
          </Button>
          <Button onClick={handleSubmit}>
            {project ? 'Сохранить' : 'Создать'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Название проекта"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Описание
          </label>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Статус"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
            options={statusOptions}
          />
          
          <Input
            label="Прогресс (%)"
            type="number"
            min="0"
            max="100"
            value={formData.progress}
            onChange={(e) => setFormData({ ...formData, progress: Number(e.target.value) })}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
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
        
        <Input
          label="Бюджет (₽)"
          type="number"
          min="0"
          value={formData.budget}
          onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
        />
        
        <Select
          label="Владелец"
          value={formData.owner_id}
          onChange={(e) => setFormData({ ...formData, owner_id: e.target.value })}
          options={[
            { value: '', label: 'Выберите владельца' },
            ...users.map(u => ({ value: u.id, label: u.name })),
          ]}
          required
        />
        
        <Input
          label="Организация клиента"
          value={formData.client_organization}
          onChange={(e) => setFormData({ ...formData, client_organization: e.target.value })}
        />
      </form>
    </Modal>
  );
};