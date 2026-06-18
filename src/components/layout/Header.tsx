import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, LogOut, User, ChevronDown, Shield, Heart, UserCheck, Moon, Sun } from 'lucide-react';
import { useAppStore } from '@/store';
import { fmtDateCN, fmtWeekday } from '@/utils/date';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';
import { useTheme } from '@/hooks/useTheme';

const roleConfig: Record<UserRole, { label: string; icon: typeof Shield; color: string }> = {
  admin: { label: '管理员', icon: Shield, color: 'text-purple-600 bg-purple-50' },
  nurse: { label: '护理人员', icon: Heart, color: 'text-rose-600 bg-rose-50' },
  family: { label: '家属', icon: UserCheck, color: 'text-blue-600 bg-blue-50' },
};

export function Header() {
  const { currentUser, logout, switchRole, alerts } = useAppStore();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const clickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) setRoleMenuOpen(false);
    };
    document.addEventListener('mousedown', clickOutside);
    return () => document.removeEventListener('mousedown', clickOutside);
  }, []);

  if (!currentUser) return null;

  const pendingAlerts = alerts.filter((a) => a.status === 'pending').length;
  const roleCfg = roleConfig[currentUser.role];
  const RoleIcon = roleCfg.icon;
  const today = new Date();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-18 shrink-0 bg-card/80 backdrop-blur-sm border-b border-border/50 flex items-center justify-between px-8">
      <div>
        <p className="text-[13px] text-muted-foreground">{fmtDateCN(today)} · {fmtWeekday(today)}</p>
        <h2 className="text-lg font-semibold text-foreground">
          {currentUser.role === 'family' ? '欢迎，' + currentUser.name : '上午好，' + currentUser.name + ' 👋'}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
          <input
            type="text"
            placeholder="搜索老人姓名/编号..."
            className="w-72 h-10 pl-10 pr-4 rounded-xl bg-muted/50 border border-transparent text-sm focus:outline-none focus:bg-background focus:border-border transition-all placeholder:text-muted-foreground/40"
          />
        </div>

        <button
          onClick={toggleTheme}
          className="w-10 h-10 rounded-xl bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          title={theme === 'dark' ? '切换为浅色模式' : '切换为深色模式'}
        >
          {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
        </button>

        <button className="relative w-10 h-10 rounded-xl bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="w-4.5 h-4.5" />
          {pendingAlerts > 0 && (
            <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center">
              {pendingAlerts}
            </span>
          )}
        </button>

        {currentUser.role !== 'family' && (
          <div className="relative" ref={roleRef}>
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="h-10 px-4 rounded-xl bg-muted/50 hover:bg-muted flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <RoleIcon className={cn('w-4 h-4', roleCfg.color.split(' ')[0])} />
              <span className={roleCfg.color.split(' ')[0]}>{roleCfg.label}</span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            {roleMenuOpen && (
              <div className="absolute right-0 top-11 w-44 py-2 rounded-2xl bg-card shadow-hover border border-border/50 z-40 animate-fade-in">
                {(['admin', 'nurse'] as UserRole[]).filter((r) => r !== currentUser.role).map((r) => {
                  const cfg = roleConfig[r];
                  const I = cfg.icon;
                  return (
                    <button
                      key={r}
                      onClick={() => {
                        switchRole(r);
                        setRoleMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 flex items-center gap-2.5 text-sm hover:bg-accent text-left transition-colors"
                    >
                      <I className={cn('w-4 h-4', cfg.color.split(' ')[0])} />
                      切换为<kbd className={cfg.color}>{cfg.label}</kbd>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="h-11 pl-1.5 pr-4 rounded-full bg-muted/50 hover:bg-muted flex items-center gap-2.5 transition-colors"
          >
            <div className="w-8 h-8 rounded-full gradient-amber flex items-center justify-center text-white text-sm font-bold shadow-warm">
              {currentUser.name.charAt(0)}
            </div>
            <span className="text-sm font-medium">{currentUser.name}</span>
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 w-56 py-2 rounded-2xl bg-card shadow-hover border border-border/50 z-40 animate-fade-in">
              <div className="px-4 py-3 border-b border-border/50">
                <p className="text-sm font-semibold">{currentUser.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{currentUser.phone}</p>
              </div>
              <button className="w-full px-4 py-2.5 flex items-center gap-2.5 text-sm hover:bg-accent transition-colors">
                <User className="w-4 h-4 text-muted-foreground" />
                个人中心
              </button>
              <div className="my-1 border-t border-border/30" />
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2.5 flex items-center gap-2.5 text-sm text-danger hover:bg-danger/5 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                退出登录
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
