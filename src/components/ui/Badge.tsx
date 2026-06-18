import { cn } from '@/lib/utils';

type Variant = 'success' | 'warning' | 'danger' | 'info' | 'gray' | 'primary';

interface BadgeProps {
  children: React.ReactNode;
  variant?: Variant;
  size?: 'sm' | 'md';
  className?: string;
  icon?: React.ReactNode;
}

const variantMap: Record<Variant, string> = {
  success: 'bg-success-light text-success border-success/20',
  warning: 'bg-warning-light text-warning-foreground border-warning/20',
  danger: 'bg-danger-light text-danger border-danger/20',
  info: 'bg-blue-50 text-blue-600 border-blue-100',
  gray: 'bg-muted text-muted-foreground border-muted-foreground/10',
  primary: 'bg-accent text-accent-foreground border-primary/20',
};

const sizeMap = { sm: 'text-[11px] px-2 py-0.5', md: 'text-xs px-3 py-1' };

export function Badge({ children, variant = 'gray', size = 'md', className, icon }: BadgeProps) {
  return (
    <span className={cn('badge border', variantMap[variant], sizeMap[size], className)}>
      {icon}
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: 'active' | 'suspended' | 'discharged' | 'present' | 'absent' | 'leave' | 'unpaid' | 'paid' | 'overdue' }) {
  const map: Record<string, { label: string; variant: Variant }> = {
    active: { label: '在托', variant: 'success' },
    suspended: { label: '暂停', variant: 'warning' },
    discharged: { label: '离托', variant: 'gray' },
    present: { label: '已到托', variant: 'success' },
    absent: { label: '未到托', variant: 'danger' },
    leave: { label: '请假', variant: 'warning' },
    unpaid: { label: '待支付', variant: 'warning' },
    paid: { label: '已支付', variant: 'success' },
    overdue: { label: '已逾期', variant: 'danger' },
  };
  const cfg = map[status] || { label: status, variant: 'gray' };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
