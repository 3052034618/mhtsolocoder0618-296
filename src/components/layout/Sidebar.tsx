import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  FileText,
  AlertTriangle,
  CalendarDays,
  Receipt,
  Home,
  ScrollText,
  CreditCard,
  Bell,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
  group?: string;
}

const allNavItems: NavItem[] = [
  { path: '/', label: '仪表盘', icon: LayoutDashboard, roles: ['admin', 'nurse'], group: '管理端' },
  { path: '/elders', label: '老人档案', icon: Users, roles: ['admin', 'nurse'] },
  { path: '/checkin', label: '签到管理', icon: ClipboardCheck, roles: ['admin', 'nurse'] },
  { path: '/care-records', label: '护理记录', icon: FileText, roles: ['admin', 'nurse'] },
  { path: '/health-alerts', label: '健康异常', icon: AlertTriangle, roles: ['admin'] },
  { path: '/activities', label: '活动排期', icon: CalendarDays, roles: ['admin'] },
  { path: '/bills', label: '账单管理', icon: Receipt, roles: ['admin'] },

  { path: '/family', label: '家属首页', icon: Home, roles: ['family'], group: '家属端' },
  { path: '/family/records', label: '护理记录', icon: ScrollText, roles: ['family'] },
  { path: '/family/activities', label: '活动通知', icon: Bell, roles: ['family'] },
  { path: '/family/bills', label: '账单支付', icon: CreditCard, roles: ['family'] },
];

interface SidebarProps {
  role: UserRole;
}

export function Sidebar({ role }: SidebarProps) {
  const location = useLocation();
  const items = allNavItems.filter((item) => item.roles.includes(role));
  const groups = [...new Set(items.map((i) => i.group).filter(Boolean) as string[])];

  return (
    <aside className="w-64 shrink-0 h-screen bg-card border-r border-border/50 flex flex-col">
      <div className="h-18 px-6 py-5 border-b border-border/50 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl gradient-amber flex items-center justify-center shadow-warm">
          <Home className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-foreground leading-tight">颐养天年</h1>
          <p className="text-[11px] text-muted-foreground">日间照护中心</p>
        </div>
      </div>

      <nav className="flex-1 py-5 px-3 overflow-y-auto scrollbar-thin">
        {groups.length > 0 ? (
          groups.map((group) => (
            <div key={group} className="mb-5">
              <p className="px-3 text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-wider mb-2">
                {group}
              </p>
              <div className="space-y-1">
                {items
                  .filter((i) => i.group === group)
                  .map((item) => (
                    <NavItem key={item.path} item={item} isActive={location.pathname === item.path || location.pathname.startsWith(item.path + '/')} />
                  ))}
              </div>
            </div>
          ))
        ) : (
          <div className="space-y-1">
            {items.map((item) => (
              <NavItem
                key={item.path}
                item={item}
                isActive={location.pathname === item.path || location.pathname.startsWith(item.path + '/')}
              />
            ))}
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-border/50 m-3 rounded-2xl bg-gradient-to-br from-primary/5 to-accent">
        <p className="text-xs font-medium text-foreground mb-1">温馨提示</p>
        <p className="text-xs text-muted-foreground leading-relaxed">今日已为 {role === 'family' ? '您的家人' : '15位老人'} 提供贴心服务 💛</p>
      </div>
    </aside>
  );
}

function NavItem({ item, isActive }: { item: NavItem; isActive: boolean }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.path}
      className={cn(
        'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
        isActive
          ? 'bg-primary text-primary-foreground shadow-warm'
          : 'text-foreground/70 hover:bg-accent hover:text-foreground',
      )}
    >
      <Icon className={cn('w-[18px] h-[18px] shrink-0', isActive ? '' : 'group-hover:scale-110 transition-transform')} />
      <span>{item.label}</span>
    </NavLink>
  );
}
