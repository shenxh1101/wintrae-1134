import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useStore } from '../../store/useStore';
import { clsx } from 'clsx';

export const Layout: React.FC = () => {
  const { sidebarCollapsed, darkMode } = useStore();

  return (
    <div className={clsx('min-h-screen bg-gray-50 dark:bg-gray-950', darkMode && 'dark')}>
      <Sidebar />
      <div
        className={clsx(
          'transition-all duration-300',
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        )}
      >
        <Header />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
