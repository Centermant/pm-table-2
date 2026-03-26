import React, { useState } from 'react';
import { Database, Download, Upload, Trash2, RefreshCw, Shield } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { getTasks, getProjects, getUsers, initializeStorage } from '../lib/storage';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('system');
  
  const tabs = [
    { id: 'system', label: 'Система', icon: Shield },
    { id: 'data', label: 'Данные', icon: Database },
  ];
  
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Shield className="w-8 h-8 text-yellow-500 dark:text-yellow-400" />
          Администрирование
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Системные настройки и управление данными</p>
      </div>
      
      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-64 flex-shrink-0">
          <Card className="p-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </Card>
        </div>
        
        {/* Content */}
        <div className="flex-1">
          {activeTab === 'system' && <SystemTab />}
          {activeTab === 'data' && <DataTab />}
        </div>
      </div>
    </div>
  );
}

const SystemTab: React.FC = () => {
  const users = getUsers();
  const projects = getProjects();
  const tasks = getTasks();
  
  const stats = {
    totalUsers: users.length,
    activeUsers: users.filter(u => u.is_active).length,
    admins: users.filter(u => u.role === 'admin').length,
    totalProjects: projects.length,
    activeProjects: projects.filter(p => p.status === 'active').length,
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'done').length,
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">Статистика системы</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">Пользователи</p>
            <p className="text-3xl font-bold text-blue-900 dark:text-blue-200">{stats.totalUsers}</p>
            <div className="flex items-center gap-3 mt-2 text-sm">
              <span className="text-green-600 dark:text-green-400">✓ {stats.activeUsers} активных</span>
              <span className="text-yellow-600 dark:text-yellow-400">👑 {stats.admins} админов</span>
            </div>
          </div>
          
          <div className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
            <p className="text-sm text-purple-600 dark:text-purple-400 font-medium mb-1">Проекты</p>
            <p className="text-3xl font-bold text-purple-900 dark:text-purple-200">{stats.totalProjects}</p>
            <div className="flex items-center gap-3 mt-2 text-sm">
              <span className="text-green-600 dark:text-green-400">⚡ {stats.activeProjects} активных</span>
            </div>
          </div>
          
          <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
            <p className="text-sm text-green-600 dark:text-green-400 font-medium mb-1">Задачи</p>
            <p className="text-3xl font-bold text-green-900 dark:text-green-200">{stats.totalTasks}</p>
            <div className="flex items-center gap-3 mt-2 text-sm">
              <span className="text-blue-600 dark:text-blue-400">✓ {stats.completedTasks} выполнено</span>
            </div>
          </div>
        </div>
      </Card>
      
      <Card>
        <h2 className="text-xl font-semibold mb-6">Системная информация</h2>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Версия приложения</span>
            <Badge variant="info">v1.0.0</Badge>
          </div>
          
          <div className="flex items-center justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Хранилище данных</span>
            <Badge variant="default">LocalStorage</Badge>
          </div>
          
          <div className="flex items-center justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Статус системы</span>
            <Badge variant="success">Работает</Badge>
          </div>
          
          <div className="flex items-center justify-between py-2">
            <span className="text-gray-600">Последнее обновление</span>
            <span className="text-sm font-medium">{new Date().toLocaleString('ru-RU')}</span>
          </div>
        </div>
      </Card>
      
      <Card>
        <h2 className="text-xl font-semibold mb-6">Журнал аудита</h2>
        
        <div className="space-y-2">
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Вход в систему</p>
                <p className="text-xs text-gray-600">Пользователь: Иван Админов</p>
              </div>
              <span className="text-xs text-gray-500">2 часа назад</span>
            </div>
          </div>
          
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Создан проект</p>
                <p className="text-xs text-gray-600">Проект: Редизайн корпоративного сайта</p>
              </div>
              <span className="text-xs text-gray-500">5 часов назад</span>
            </div>
          </div>
          
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Добавлен пользователь</p>
                <p className="text-xs text-gray-600">Пользователь: Мария Петрова</p>
              </div>
              <span className="text-xs text-gray-500">1 день назад</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

const DataTab: React.FC = () => {
  const handleExportData = () => {
    const data = {
      users: getUsers(),
      projects: getProjects(),
      tasks: getTasks(),
      exportDate: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pm-table-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  const handleImportData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          try {
            const data = JSON.parse(e.target.result);
            if (confirm('Вы уверены? Это перезапишет все текущие данные.')) {
              localStorage.setItem('pm-table-users', JSON.stringify(data.users));
              localStorage.setItem('pm-table-projects', JSON.stringify(data.projects));
              localStorage.setItem('pm-table-tasks', JSON.stringify(data.tasks));
              alert('Данные успешно импортированы');
              window.location.reload();
            }
          } catch (error) {
            alert('Ошибка при импорте данных');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };
  
  const handleResetData = () => {
    if (confirm('Вы уверены? Все данные будут сброшены до начальных значений.')) {
      localStorage.clear();
      initializeStorage();
      alert('Данные сброшены');
      window.location.reload();
    }
  };
  
  const handleClearAll = () => {
    if (confirm('Вы уверены? Это удалит ВСЕ данные из системы безвозвратно!')) {
      if (confirm('Последнее предупреждение! Все данные будут удалены!')) {
        localStorage.clear();
        alert('Все данные удалены');
        window.location.href = '/login';
      }
    }
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-semibold mb-6">Экспорт и импорт данных</h2>
        
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <div className="flex items-start gap-3 mb-3">
              <Download className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium text-blue-900 dark:text-blue-200 mb-1">Экспорт данных</h3>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Выгрузить все данные системы в JSON файл для резервного копирования
                </p>
              </div>
            </div>
            <Button variant="primary" onClick={handleExportData}>
              <Download className="w-4 h-4 mr-2" />
              Экспортировать данные
            </Button>
          </div>
          
          <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
            <div className="flex items-start gap-3 mb-3">
              <Upload className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium text-green-900 dark:text-green-200 mb-1">Импорт данных</h3>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Загрузить данные из резервной копии (заменит текущие данные)
                </p>
              </div>
            </div>
            <Button variant="secondary" onClick={handleImportData}>
              <Upload className="w-4 h-4 mr-2" />
              Импортировать данные
            </Button>
          </div>
        </div>
      </Card>
      
      <Card>
        <h2 className="text-xl font-semibold mb-6">Управление данными</h2>
        
        <div className="space-y-4">
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
            <div className="flex items-start gap-3 mb-3">
              <RefreshCw className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium text-yellow-900 dark:text-yellow-200 mb-1">Сброс до начальных данных</h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Восстановить демо-данные по умолчанию (удалит все изменения)
                </p>
              </div>
            </div>
            <Button variant="secondary" onClick={handleResetData}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Сбросить данные
            </Button>
          </div>
          
          <div className="p-4 bg-red-50 dark:bg-red-900/30 rounded-lg border-2 border-red-200 dark:border-red-800">
            <div className="flex items-start gap-3 mb-3">
              <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium text-red-900 dark:text-red-200 mb-1">Удалить все данные</h3>
                <p className="text-sm text-red-700 dark:text-red-300">
                  <strong>Опасная операция!</strong> Удалит все данные из системы без возможности восстановления
                </p>
              </div>
            </div>
            <Button variant="danger" onClick={handleClearAll}>
              <Trash2 className="w-4 h-4 mr-2" />
              Удалить все данные
            </Button>
          </div>
        </div>
      </Card>
      
      <Card>
        <h2 className="text-xl font-semibold mb-6">Информация о хранилище</h2>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Тип хранилища</span>
            <Badge variant="default">LocalStorage</Badge>
          </div>
          
          <div className="flex items-center justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Пользователей</span>
            <span className="font-medium">{getUsers().length}</span>
          </div>
          
          <div className="flex items-center justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Проектов</span>
            <span className="font-medium">{getProjects().length}</span>
          </div>
          
          <div className="flex items-center justify-between py-2">
            <span className="text-gray-600">Задач</span>
            <span className="font-medium">{getTasks().length}</span>
          </div>
        </div>
      </Card>
    </div>
  );
};