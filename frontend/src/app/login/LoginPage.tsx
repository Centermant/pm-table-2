import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { LogIn } from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { getUsers, initializeStorage } from '../lib/storage';
import { login, isAuthenticated } from '../lib/auth';

export default function LoginPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<Array<{ id: string; name: string; email: string; role: string }>>([]);
  
  useEffect(() => {
    // Инициализация данных при загрузке
    initializeStorage();
    
    // Проверка авторизации
    if (isAuthenticated()) {
      navigate('/');
    }
    
    // Загрузка списка пользователей для выбора
    const allUsers = getUsers();
    setUsers(allUsers);
  }, [navigate]);
  
  const handleLogin = (userId: string) => {
    const user = login(userId);
    if (user) {
      navigate('/');
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 dark:bg-blue-500 rounded-full mb-4">
            <LogIn className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">PM-Table</h1>
          <p className="text-gray-600 dark:text-gray-400">Система управления проектами</p>
        </div>
        
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Выберите пользователя</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
            Демо-режим: выберите пользователя для входа в систему
          </p>
          
          <div className="space-y-3">
            {users.map(user => (
              <button
                key={user.id}
                onClick={() => handleLogin(user.id)}
                className="w-full p-4 text-left border-2 border-gray-200 dark:border-gray-600 rounded-lg hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {user.name}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{user.email}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {user.role === 'admin' && (
                      <span className="text-xs font-medium text-yellow-700 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30 px-2 py-1 rounded">
                        👑 Админ
                      </span>
                    )}
                    {user.role === 'user' && (
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        Пользователь
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-xs text-blue-800 dark:text-blue-300">
              💡 <strong>Подсказка:</strong> Войдите как администратор для доступа ко всем функциям системы
            </p>
          </div>
        </Card>
        
        <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>В production версии здесь будет Google OAuth авторизация</p>
        </div>
      </div>
    </div>
  );
}