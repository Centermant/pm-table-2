import React from 'react';
import { Select } from './Select';

interface MonthYearPickerProps {
  month: number;
  year: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
}

export const MonthYearPicker: React.FC<MonthYearPickerProps> = ({
  month,
  year,
  onMonthChange,
  onYearChange,
}) => {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthOptions = [
    { value: '0', label: 'Январь' },
    { value: '1', label: 'Февраль' },
    { value: '2', label: 'Март' },
    { value: '3', label: 'Апрель' },
    { value: '4', label: 'Май' },
    { value: '5', label: 'Июнь' },
    { value: '6', label: 'Июль' },
    { value: '7', label: 'Август' },
    { value: '8', label: 'Сентябрь' },
    { value: '9', label: 'Октябрь' },
    { value: '10', label: 'Ноябрь' },
    { value: '11', label: 'Декабрь' },
  ];

  const yearOptions = Array.from({ length: 81 }, (_, i) => {
    const y = 2020 + i;
    return { value: y.toString(), label: y.toString() };
  });

  return (
    <div className="flex gap-3">
      <div className="flex-1">
        <select
          value={month.toString()}
          onChange={(e) => onMonthChange(parseInt(e.target.value))}
          className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {monthOptions.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className={
                parseInt(option.value) === currentMonth
                  ? 'bg-gray-200 dark:bg-gray-600 font-semibold'
                  : ''
              }
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex-1">
        <select
          value={year.toString()}
          onChange={(e) => onYearChange(parseInt(e.target.value))}
          className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {yearOptions.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className={
                parseInt(option.value) === currentYear
                  ? 'bg-gray-200 dark:bg-gray-600 font-semibold'
                  : ''
              }
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};