import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Bell,
  Dumbbell,
  Gamepad2,
  BookOpen,
  Users as UsersIcon,
  HeartHandshake,
  FileText,
} from 'lucide-react';
import { format, eachDayOfInterval, endOfWeek, startOfWeek, isSameDay, parseISO, addWeeks } from 'date-fns';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { todayStr, fmtDateCN, fmtWeekday } from '@/utils/date';
import { cn } from '@/lib/utils';

const cats = [
  { k: 'exercise', l: '运动', i: Dumbbell, c: 'emerald' },
  { k: 'game', l: '游戏', i: Gamepad2, c: 'blue' },
  { k: 'education', l: '学习', i: BookOpen, c: 'purple' },
  { k: 'social', l: '社交', i: UsersIcon, c: 'rose' },
  { k: 'therapy', l: '康复', i: HeartHandshake, c: 'amber' },
];
const catMap: any = Object.fromEntries(cats.map((c) => [c.k, c]));

export function FamilyActivities() {
  const { activities, currentUser, elders } = useAppStore();
  const relatedElderIds = currentUser?.relatedElderIds || [];
  const relatedElder = elders.find((e) => relatedElderIds.includes(e.id) || e.familyUserId === currentUser?.id);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: endOfWeek(weekStart, { weekStartsOn: 1 }) });

  const filtered = useMemo(() => {
    return activities
      .filter((a) => a.notifyFamily && parseISO(a.date) >= weekStart)
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
  }, [activities, weekStart]);

  const grouped: any = {};
  filtered.forEach((a) => {
    if (!grouped[a.date]) grouped[a.date] = [];
    grouped[a.date].push(a);
  });

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <Card>
        <CardHeader
          icon={<CalendarDays className="w-5 h-5 text-primary" />}
          title="活动通知"
          subtitle="本周活动安排（照护中心已通知）"
          right={<Badge variant="primary" size="sm"><Bell className="w-3 h-3" />{filtered.length}项</Badge>}
        />
        <CardBody className="pt-0">
          <div className="grid grid-cols-7 gap-1.5 mb-4">
            {weekDays.map((d, idx) => {
              const dateStr = format(d, 'yyyy-MM-dd');
              const isToday = dateStr === todayStr();
              const actCount = grouped[dateStr]?.length || 0;
              return (
                <div key={dateStr} className={cn(
                  'p-2 rounded-xl text-center border-2 transition-all',
                  isToday ? 'border-primary bg-primary/5 shadow-warm' : 'border-border/50 bg-card',
                )}>
                  <p className={cn('text-[10px] font-medium mb-0.5', isToday ? 'text-primary' : 'text-muted-foreground')}>
                    {['一','二','三','四','五','六','日'][idx]}
                  </p>
                  <p className={cn('text-lg font-bold', isToday && 'text-primary')}>{format(d, 'd')}</p>
                  {actCount > 0 && <div className="w-1.5 h-1.5 rounded-full bg-primary mx-auto mt-1 animate-pulse-soft" />}
                </div>
              );
            })}
          </div>

          {Object.keys(grouped).length > 0 ? (
            <div className="space-y-5">
              {weekDays.filter((d) => grouped[format(d, 'yyyy-MM-dd')]?.length > 0).map((d) => {
                const dateStr = format(d, 'yyyy-MM-dd');
                const acts = grouped[dateStr];
                const isToday = dateStr === todayStr();
                return (
                  <div key={dateStr}>
                    <div className="flex items-center gap-2 mb-2.5 pl-1">
                      <div className={cn('w-2 h-2 rounded-full', isToday ? 'bg-primary animate-pulse-soft' : 'bg-primary/40')} />
                      <p className="text-sm font-bold">{fmtDateCN(dateStr)} {fmtWeekday(dateStr)}</p>
                      {isToday && <Badge variant="primary" size="sm">今天</Badge>}
                    </div>
                    <div className="space-y-2.5 pl-3 border-l-2 border-border/60">
                      {acts.map((a: any, idx: number) => {
                        const cfg = catMap[a.category] || cats[0];
                        const I = cfg.i;
                        const participated = relatedElder && a.participantIds.includes(relatedElder.id);
                        return (
                          <motion.div
                            key={a.id}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.03 }}
                            className="p-4 rounded-2xl bg-gradient-to-r from-card to-muted/30 border border-border/50 relative"
                          >
                            <div className="flex items-start gap-3">
                              <div className={cn('w-11 h-11 shrink-0 rounded-xl flex items-center justify-center shadow-card')} style={{
                                backgroundColor: cfg.c === 'emerald' ? 'rgb(236 253 245)' : undefined,
                                color: cfg.c === 'emerald' ? 'rgb(16 185 129)' : undefined,
                              }}>
                                <I className="w-5 h-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="font-bold">{a.name}</h4>
                                  <Badge variant="primary" size="sm" className="flex items-center gap-1"><Clock className="w-3 h-3" />{a.startTime}-{a.endTime}</Badge>
                                  {participated ? <Badge variant="success" size="sm">✓ 已参加</Badge> : <Badge variant="info" size="sm">可选参加</Badge>}
                                </div>
                                <div className="mt-1.5 flex items-center gap-4 text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{a.location}</span>
                                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{a.participantIds.length}人参加</span>
                                </div>
                                {a.description && <p className="mt-2 text-sm text-foreground/75 leading-relaxed">{a.description}</p>}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState icon={<FileText className="w-10 h-10" />} title="近期暂无活动" description="照护中心安排活动后将自动通知" />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
