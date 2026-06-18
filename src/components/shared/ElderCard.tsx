import { Link } from 'react-router-dom';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import type { Elder } from '@/types';
import { Phone, MapPin, Calendar, UserCircle2, Pill, AlertTriangle } from 'lucide-react';
import { fmtDateCN } from '@/utils/date';
import { cn } from '@/lib/utils';

interface ElderCardProps {
  elder: Elder;
  onClick?: () => void;
  compact?: boolean;
  statusBadge?: string;
}

export function ElderCard({ elder, onClick, compact = false, statusBadge }: ElderCardProps) {
  const alertCount = elder.chronicDiseases.length + elder.dietaryRestrictions.filter((d) => d.severity === 'severe').length;

  const content = (
    <div
      onClick={onClick}
      className={cn(
        'card-hover p-4 cursor-pointer group relative overflow-hidden',
        compact ? 'p-3' : '',
      )}
    >
      <div className="absolute top-0 right-0 w-32 h-32 -translate-y-12 translate-x-12 rounded-full bg-primary/5 group-hover:bg-primary/10 transition-colors" />

      <div className="relative flex items-start gap-4">
        <div className="relative shrink-0">
          <img
            src={elder.photoUrl}
            alt={elder.name}
            className={cn(
              'rounded-xl object-cover border-2 border-white shadow-soft',
              compact ? 'w-14 h-14' : 'w-16 h-16',
            )}
            loading="lazy"
          />
          <div className={cn(
            'absolute -bottom-1 -right-1 rounded-full border-2 border-white',
            elder.gender === 'male' ? 'bg-blue-500' : 'bg-pink-500',
          )}>
            <UserCircle2 className="w-3.5 h-3.5 text-white p-0.5" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                  {elder.name}
                </h4>
                <span className="text-xs text-muted-foreground shrink-0">
                  {elder.gender === 'male' ? '男' : '女'} · {elder.age}岁
                </span>
              </div>
              {!compact && (
                <p className="mt-1 text-xs text-muted-foreground truncate">{elder.healthStatus.slice(0, 30)}...</p>
              )}
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              {statusBadge ? (
                <StatusBadge status={statusBadge as any} />
              ) : (
                <StatusBadge status={elder.status as any} />
              )}
              {alertCount > 0 && (
                <Badge variant="warning" size="sm">
                  <AlertTriangle className="w-3 h-3" />
                  {alertCount}项注意
                </Badge>
              )}
            </div>
          </div>

          {!compact && (
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Phone className="w-3.5 h-3.5 text-muted-foreground/70" />
                <span className="truncate">{elder.phone}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 text-muted-foreground/70" />
                <span>入托 {fmtDateCN(elder.admissionDate)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground col-span-2">
                <MapPin className="w-3.5 h-3.5 text-muted-foreground/70 shrink-0" />
                <span className="truncate">{elder.address}</span>
              </div>
            </div>
          )}

          {!compact && (
            <div className="mt-4 pt-3.5 border-t border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {elder.medications.length > 0 && (
                  <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                    <Pill className="w-3 h-3" />
                    {elder.medications.length}种药物
                  </div>
                )}
                {elder.chronicDiseases.slice(0, 2).map((d) => (
                  <span key={d} className="text-xs px-2.5 py-1 rounded-full bg-rose-50 text-rose-600">
                    {d}
                  </span>
                ))}
              </div>
              <span className="text-xs text-primary/80 font-medium group-hover:text-primary transition-colors">
                查看详情 →
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return onClick ? content : <Link to={`/elders/${elder.id}`}>{content}</Link>;
}
