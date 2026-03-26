import React, { useState } from 'react';
import { User, Shield, Palette, Save, Moon, Sun } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { HelpButton } from '../components/HelpButton';
import { getAuthUser } from '../lib/auth';
import { updateUser } from '../lib/storage';
import { useTheme } from '../lib/theme';

export default function SettingsPage() {
  const user = getAuthUser();
  const [activeTab, setActiveTab] = useState('profile');
  
  if (!user) return null;
  
  const tabs = [
    { id: 'profile', label: 'Профиль', icon: User },
    { id: 'security', label: 'Безопасность', icon: Shield },
    { id: 'appearance', label: 'Внешний вид', icon: Palette },
  ];
  
  return (
    <div className="p-4 md:p-6">
      <HelpButton content={
        <>
          <p><strong>Настройки</strong> позволяют управлять вашим профилем и предпочтениями.</p>
          <p className="mt-2"><strong>Разделы:</strong></p>
          <ul className="list-disc pl-5 mt-1">
            <li><strong>Профиль</strong> — изменение имени и должности (email изменить нельзя)</li>
            <li><strong>Безопасность</strong> — информация о защите аккаунта</li>
            <li><strong>Внешний вид</strong> — переключение между светлой и темной темой</li>
          </ul>
        </>
      } />
      
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Настройки</h1>
        <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mt-1">Управление личными настройками и предпочтениями</p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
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
          {activeTab === 'profile' && <ProfileTab user={user} />}
          {activeTab === 'security' && <SecurityTab />}
          {activeTab === 'appearance' && <AppearanceTab />}
        </div>
      </div>
    </div>
  );
}

const ProfileTab: React.FC<{ user: any }> = ({ user }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    position: user.position,
  });
  
  const handleSave = () => {
    updateUser(user.id, formData);
    alert('Профиль обновлен');
    window.location.reload();
  };
  
  return (
    <Card>
      <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">Информация профиля</h2>
      
      <div className="space-y-4 max-w-md">
        <Input
          label="Имя"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Email
          </label>
          <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400">
            {user.email}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Email нельзя изменить</p>
        </div>
        
        <Input
          label="Должность"
          value={formData.position}
          onChange={(e) => setFormData({ ...formData, position: e.target.value })}
        />
        
        <div className="pt-4">
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Сохранить изменения
          </Button>
        </div>
      </div>
    </Card>
  );
};

const SecurityTab: React.FC = () => {
  return (
    <Card>
      <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">Безопасность</h2>
      
      <div className="space-y-6">
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            <strong>Авторизация через Google OAuth</strong>
          </p>
          <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
            Ваш аккаунт защищен системой Google OAuth 2.0. Для изменения пароля используйте настройки вашего аккаунта Google.
          </p>
        </div>
        
        <div>
          <h3 className="font-medium text-gray-900 dark:text-white mb-2">Срок действия сессии</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Ваша сессия автоматически продлевается при активности и истекает через 30 дней бездействия.
          </p>
        </div>
      </div>
    </Card>
  );
};

const AppearanceTab: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <Card>
      <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">Внешний вид</h2>
      
      <div className="space-y-6 max-w-md">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Тема оформления
          </label>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={theme === 'dark' ? toggleTheme : undefined}
              className={`p-4 rounded-lg border-2 transition-all ${
                theme === 'light'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                <Sun className="w-8 h-8 text-gray-900 dark:text-gray-300" />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-300">
                  Светлая
                </span>
              </div>
            </button>
            
            <button
              onClick={theme === 'light' ? toggleTheme : undefined}
              className={`p-4 rounded-lg border-2 transition-all ${
                theme === 'dark'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                <Moon className="w-8 h-8 text-gray-900 dark:text-gray-300" />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-300">
                  Темная
                </span>
              </div>
            </button>
          </div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
            Текущая тема: <span className="font-medium">{theme === 'light' ? 'Светлая' : 'Темная'}</span>
          </p>
        </div>
      </div>
    </Card>
  );
};