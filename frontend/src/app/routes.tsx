import { createBrowserRouter, Navigate } from 'react-router';
import LoginPage from './login/LoginPage';
import MainLayout from './components/MainLayout';
import DashboardPage from './dashboard/DashboardPage';
import KanbanPage from './kanban/KanbanPage';
import GanttPage from './gantt/GanttPage';
import ProjectsPage from './projects/ProjectsPage';
import TasksPage from './tasks/TasksPage';
import TeamPage from './team/TeamPage';
import SettingsPage from './settings/SettingsPage';
import AdminPage from './admin/AdminPage';
import { isAuthenticated, isAdmin } from './lib/auth';

// Компонент для защиты роутов только для авторизованных
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
};

// Компонент для защиты роутов только для администраторов
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin()) {
    return <Navigate to="/" replace />;
  }
  return children;
};

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <PrivateRoute>
        <MainLayout />
      </PrivateRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'kanban',
        element: <KanbanPage />,
      },
      {
        path: 'gantt',
        element: <GanttPage />,
      },
      {
        path: 'projects',
        element: <ProjectsPage />,
      },
      {
        path: 'tasks',
        element: <TasksPage />,
      },
      {
        path: 'team',
        element: (
          <AdminRoute>
            <TeamPage />
          </AdminRoute>
        ),
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
      {
        path: 'admin',
        element: (
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
