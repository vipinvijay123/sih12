import React from 'react';
import Header from './Header';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
  user?: User;
  onLogout?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, showHeader = true, user, onLogout }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-purple-900 dark:to-slate-900">
      {showHeader && <Header user={user} onLogout={onLogout} />}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
};

export default Layout;