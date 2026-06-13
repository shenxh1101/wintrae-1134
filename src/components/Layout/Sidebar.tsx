import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Bug,
  GitPullRequest,
  Users,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { clsx } from 'clsx';

const menuItems = [
  { path: '/', label: '首页仪表盘', icon: LayoutDashboard },
  { path: '/projects', label: '项目空间', icon: FolderKanban },
  { path: '/interfaces', label: '接口目录', icon: FileText },
  { path: '/debug', label: '调试记录', icon: Bug },
  { path: '/changes', label: '变更评审', icon: GitPullRequest },
  { path: '/members', label: '成员权限', icon: Users },
];

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { sidebarCollapsed, toggleSidebar, currentProject } = useStore();

  return (
    <div
      className={clsx(
        'fixed left-0 top-0 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 z-40',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700">
        {!sidebarCollapsed && (
          <h1 className="text-xl font-bold text-primary">API Manager</h1>
        )}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          ) : (
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          )}
        </button>
      </div>

      <nav className="mt-6 px-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path));

          return (
            <Link
              key={item.path}
              to={currentProject && item.path === '/interfaces' ? `/projects/${currentProject.id}/interfaces` : item.path}
              className={clsx(
                'flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-primary text-white shadow-lg shadow-primary/30'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {!sidebarCollapsed && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-gradient-to-r from-primary to-blue-400 rounded-lg p-4 text-white">
            <p className="text-sm font-semibold mb-1">API 管理平台</p>
            <p className="text-xs opacity-90">v1.0.0</p>
          </div>
        </div>
      )}
    </div>
  );
};
