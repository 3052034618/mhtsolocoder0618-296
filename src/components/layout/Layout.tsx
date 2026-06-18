import { useEffect, type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useAppStore } from '@/store';
import { useTheme } from '@/hooks/useTheme';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { currentUser, personalTips, regenerateAlerts } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  useTheme();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login', { replace: true });
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    if (currentUser && (personalTips.length === 0 || personalTips.length < 5)) {
      regenerateAlerts();
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const isFamily = currentUser.role === 'family';

  return (
    <div className="flex h-screen bg-background">
      {!isFamily ? (
        <Sidebar role={currentUser.role} />
      ) : (
        <div className="hidden lg:block w-16 shrink-0">
          <Sidebar role={currentUser.role} />
        </div>
      )}
      <div key={location.pathname} className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto scrollbar-thin p-6 lg:p-8 animate-fade-in-up">
          {children}
        </main>
      </div>
    </div>
  );
}
