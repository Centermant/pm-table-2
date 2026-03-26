import React, { useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Select } from '../components/Select';
import { MonthYearPicker } from '../components/MonthYearPicker';
import { HelpButton } from '../components/HelpButton';
import { getTasks, getProjects, getUsers } from '../lib/storage';
import { getAuthUser, isAdmin } from '../lib/auth';
import { format, differenceInDays, eachDayOfInterval, startOfMonth, endOfMonth, parse, isWithinInterval, setMonth, setYear } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function GanttPage() {
  const user = getAuthUser();
  const isAdminUser = isAdmin();
  const allTasks = getTasks();
  const allProjects = getProjects();
  const users = getUsers();
  
  const now = new Date();
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  
  // Фильтрация проектов
  const projects = useMemo(() => {
    if (isAdminUser) return allProjects;
    return allProjects.filter(p => 
      p.owner_id === user?.id || p.team_ids.includes(user?.id || '')
    );
  }, [allProjects, isAdminUser, user]);
  
  // Определение временного диапазона на основе выбранного месяца/года
  const dateRange = useMemo(() => {
    const date = setYear(setMonth(new Date(), selectedMonth), selectedYear);
    return {
      start: startOfMonth(date),
      end: endOfMonth(date),
    };
  }, [selectedMonth, selectedYear]);
  
  // Фильтрация задач по выбранному месяцу
  const tasks = useMemo(() => {
    let filtered = allTasks;
    
    if (!isAdminUser) {
      filtered = filtered.filter(t => t.assignee_id === user?.id || t.created_by === user?.id);
    }
    
    if (selectedProject !== 'all') {
      filtered = filtered.filter(t => t.project_id === selectedProject);
    }
    
    // Фильтруем задачи, которые пересекаются с выбранным месяцем
    filtered = filtered.filter(t => {
      const taskStart = new Date(t.start_date);
      const taskEnd = new Date(t.end_date);
      
      return (
        isWithinInterval(taskStart, { start: dateRange.start, end: dateRange.end }) ||
        isWithinInterval(taskEnd, { start: dateRange.start, end: dateRange.end }) ||
        (taskStart < dateRange.start && taskEnd > dateRange.end)
      );
    });
    
    return filtered.sort((a, b) => 
      new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
    );
  }, [allTasks, isAdminUser, user, selectedProject, dateRange]);
  
  // Генерация временной шкалы
  const timeline = useMemo(() => {
    const days = eachDayOfInterval({ start: dateRange.start, end: dateRange.end });
    const totalDays = days.length;
    
    return { days, totalDays };
  }, [dateRange]);
  
  // Расчет позиции задачи на временной шкале
  const getTaskPosition = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Обрезаем задачу по границам текущего месяца
    const clampedStart = start < dateRange.start ? dateRange.start : start;
    const clampedEnd = end > dateRange.end ? dateRange.end : end;
    
    const offsetDays = differenceInDays(clampedStart, dateRange.start);
    const duration = differenceInDays(clampedEnd, clampedStart) + 1;
    
    const left = (offsetDays / timeline.totalDays) * 100;
    const width = (duration / timeline.totalDays) * 100;
    
    return { left: `${Math.max(0, left)}%`, width: `${width}%` };
  };
  
  const projectOptions = [
    { value: 'all', label: 'Все проекты' },
    ...projects.map(p => ({ value: p.id, label: p.name })),
  ];
  
  const statusColors = {
    planned: 'bg-gray-400 dark:bg-gray-600',
    in_progress: 'bg-blue-500 dark:bg-blue-600',
    testing: 'bg-yellow-500 dark:bg-yellow-600',
    done: 'bg-green-500 dark:bg-green-600',
  };
  
  const currentMonthYear = format(dateRange.start, 'LLLL yyyy', { locale: ru });
  
  return (
    <div className="p-4 md:p-6">
      <HelpButton content={
        <>
          <p><strong>Диаграмма Ганта</strong> визуализирует сроки выполнения задач в выбранном месяце.</p>
          <p className="mt-2"><strong>Фильтры:</strong></p>
          <ul className="list-disc pl-5 mt-1">
            <li>Выберите проект для фильтрации задач</li>
            <li>Выберите месяц и год для просмотра</li>
          </ul>
          <p className="mt-2"><strong>Цвета статусов:</strong></p>
          <ul className="list-disc pl-5 mt-1">
            <li>Серый — Планируется</li>
            <li>Синий — В работе</li>
            <li>Желтый — Тестирование</li>
            <li>Зеленый — Выполнено</li>
          </ul>
        </>
      } />
      
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4">Диаграмма Ганта</h1>
        
        <div className="grid grid-cols-1 gap-4">
          <Select
            label="Проект"
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            options={projectOptions}
          />
          
          {/* Date Selector */}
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
        </div>
      </div>
      
      <Card className="overflow-x-auto">
        {tasks.length === 0 ? (
          <div className="text-center py-12 text-gray-600 dark:text-gray-400">
            Нет задач для отображения в выбранном месяце
          </div>
        ) : (
          <div className="min-w-[600px] md:min-w-[800px]">
            {/* Timeline Header */}
            <div className="flex border-b border-gray-200 dark:border-gray-700">
              <div className="w-48 md:w-64 flex-shrink-0 p-3 font-semibold bg-gray-50 dark:bg-gray-800 dark:text-white">
                Задача
              </div>
              <div className="flex-1 flex">
                {Array.from({ length: Math.ceil(timeline.totalDays / 7) }).map((_, weekIndex) => {
                  const weekStart = timeline.days[weekIndex * 7];
                  if (!weekStart) return null;
                  
                  return (
                    <div
                      key={weekIndex}
                      className="flex-1 p-2 text-center text-xs md:text-sm border-l border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 dark:text-white"
                    >
                      {format(weekStart, 'dd MMM', { locale: ru })}
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Tasks */}
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {tasks.map(task => {
                const project = projects.find(p => p.id === task.project_id);
                const assignee = users.find(u => u.id === task.assignee_id);
                const position = getTaskPosition(task.start_date, task.end_date);
                
                return (
                  <div key={task.id} className="flex items-center hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className="w-48 md:w-64 flex-shrink-0 p-3">
                      <p className="font-medium text-xs md:text-sm text-gray-900 dark:text-white mb-1 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{project?.name}</p>
                      {assignee && (
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 truncate">{assignee.name}</p>
                      )}
                    </div>
                    <div className="flex-1 relative h-12 border-l border-gray-200 dark:border-gray-700">
                      {/* Week dividers */}
                      {Array.from({ length: Math.ceil(timeline.totalDays / 7) }).map((_, i) => (
                        <div
                          key={i}
                          className="absolute top-0 bottom-0 border-l border-gray-100 dark:border-gray-700"
                          style={{ left: `${(i / Math.ceil(timeline.totalDays / 7)) * 100}%` }}
                        />
                      ))}
                      
                      {/* Task bar */}
                      <div
                        className={`absolute top-2 bottom-2 ${statusColors[task.status]} rounded px-1 md:px-2 flex items-center justify-center text-white text-xs font-medium shadow hover:opacity-90 transition-opacity cursor-pointer`}
                        style={{
                          left: position.left,
                          width: position.width,
                          minWidth: '2px',
                        }}
                        title={`${task.title} (${format(new Date(task.start_date), 'dd.MM')} - ${format(new Date(task.end_date), 'dd.MM')})`}
                      >
                        <span className="hidden md:inline">{task.duration_days}д</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}