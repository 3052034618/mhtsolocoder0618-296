import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Users,
  ClipboardCheck,
  AlertTriangle,
  FileText,
  TrendingUp,
  CalendarDays,
  ArrowRight,
  Pill,
  HeartPulse,
  UtensilsCrossed,
  Brain,
  UserCheck,
  ChevronRight,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { todayStr } from '@/utils/date';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { ElderCard } from '@/components/shared/ElderCard';
import { getTipCategoryLabel, getTipCategoryColor } from '@/utils/tips';
import { getAlertSeverityLabel, getAlertSeverityColor, getAlertStatusLabel, getAlertStatusColor, getAlertTypeLabel } from '@/utils/alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';
import type { PersonalTip } from '@/types';

const tipIconMap: Record<string, any> = {
  Pill,
  HeartPulse,
  UtensilsCrossed,
  Brain,
  UserCheck,
  Activity: HeartPulse,
  Wind: Brain,
};

export function Dashboard() {
  const { elders, checkins, alerts, personalTips, careRecords, currentUser } = useAppStore();
  const today = todayStr();

  const activeElders = elders.filter((e) => e.status === 'active');
  const todayCheckins = checkins.filter((c) => c.date === today);
  const checkedInToday = todayCheckins.filter((c) => c.status === 'present').length;
  const pendingAlerts = alerts.filter((a) => a.status !== 'resolved');
  const todayRecords = careRecords.filter((r) => r.date === today);
  const checkinRate = activeElders.length ? Math.round((checkedInToday / activeElders.length) * 100) : 0;

  const stats = [
    {
      label: '今日到托',
      value: checkedInToday,
      total: `共${activeElders.length}人`,
      rate: `${checkinRate}%`,
      gradient: 'gradient-amber',
      icon: Users,
      change: '+2',
      path: '/checkin',
    },
    {
      label: '今日护理记录',
      value: todayRecords.length,
      total: '已录入',
      rate: null,
      gradient: 'gradient-green',
      icon: FileText,
      change: '实时',
      path: '/care-records',
    },
    {
      label: '待处理异常',
      value: pendingAlerts.length,
      total: pendingAlerts.filter((a) => a.severity === 'high').length + '紧急',
      rate: null,
      gradient: 'gradient-rose',
      icon: AlertTriangle,
      change: '需关注',
      path: '/health-alerts',
    },
    {
      label: '个性化提醒',
      value: personalTips.length,
      total: '护理注意事项',
      rate: null,
      gradient: 'gradient-blue',
      icon: ClipboardCheck,
      change: '今日',
      path: '/elders',
    },
  ];

  const recentTips = personalTips.slice(0, 8);
  const todayEldersWithStatus = activeElders.slice(0, 6).map((e) => {
    const ci = todayCheckins.find((c) => c.elderId === e.id);
    return { elder: e, status: ci?.status || 'absent' };
  });

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * idx, duration: 0.4 }}
            >
              <Link to={s.path}>
                <Card hover className="relative overflow-hidden">
                  <div className={`absolute -top-6 -right-6 w-28 h-28 opacity-20 rounded-full blur-2xl ${s.gradient}`} />
                  <CardBody className="pb-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-4xl font-bold text-foreground tracking-tight animate-count-up">
                            {s.value}
                          </span>
                          {s.rate && <span className="text-sm text-muted-foreground">{s.rate}</span>}
                        </div>
                        <p className="mt-1.5 text-xs text-muted-foreground">{s.total}</p>
                      </div>
                      <div className={`w-12 h-12 rounded-2xl ${s.gradient} text-white flex items-center justify-center shadow-lg`}>
                        <Icon className="w-6 h-6" />
                      </div>
                    </div>
                    <div className="mt-5 pt-4 border-t border-border/50 flex items-center justify-between">
                      <Badge variant="primary" size="sm">
                        <TrendingUp className="w-3 h-3" />
                        {s.change}
                      </Badge>
                      <span className="text-xs text-primary/80 font-medium flex items-center gap-1 hover:gap-2 transition-all">
                        查看详情 <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
          className="xl:col-span-2 space-y-6"
        >
          <Card>
            <CardHeader
              icon={<CalendarDays className="w-5 h-5 text-primary" />}
              title="今日到托看板"
              subtitle={currentUser?.role === 'admin' ? '管理员可快速处理签到操作' : '护理人员请及时核认签到'}
              right={
                <Link to="/checkin">
                  <Button variant="secondary" size="sm">
                    签到管理 <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              }
            />
            <CardBody>
              {todayEldersWithStatus.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {todayEldersWithStatus.map(({ elder, status }, idx) => (
                    <motion.div
                      key={elder.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 + idx * 0.05 }}
                    >
                      <ElderCard elder={elder} compact statusBadge={status} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<ClipboardCheck className="w-8 h-8" />} title="暂无签到记录" description="开始为今天的老人办理签到吧" />
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              icon={<AlertTriangle className="w-5 h-5 text-danger" />}
              title="健康异常提醒"
              subtitle={`共 ${pendingAlerts.length} 条待处理异常`}
              right={
                <Link to="/health-alerts">
                  <Button variant="outline" size="sm">查看全部</Button>
                </Link>
              }
            />
            <CardBody>
              {pendingAlerts.length > 0 ? (
                <div className="space-y-3">
                  {pendingAlerts.slice(0, 4).map((a, idx) => (
                    <motion.div
                      key={a.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.35 + idx * 0.06 }}
                      className={cn(
                        'p-4 rounded-2xl border transition-all hover:shadow-card',
                        getAlertStatusColor(a.status),
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <Badge className={getAlertSeverityColor(a.severity)} variant="gray">
                          {getAlertSeverityLabel(a.severity)}
                        </Badge>
                        <Badge variant="info">{getAlertTypeLabel(a.type)}</Badge>
                        <Badge className={cn('ml-auto', getAlertStatusColor(a.status))} variant="gray">
                          {getAlertStatusLabel(a.status)}
                        </Badge>
                      </div>
                      <p className="mt-2.5 text-sm text-foreground leading-relaxed">{a.description}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">涉及老人：{elders.find((e) => e.id === a.elderId)?.name}</p>
                        <Link to={`/elders/${a.elderId}`} className="text-xs font-medium text-primary hover:underline">
                          查看老人详情 →
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<HeartPulse className="w-8 h-8" />} title="一切正常" description="暂无健康异常，继续保持关注" />
              )}
            </CardBody>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <Card className="h-full">
            <CardHeader
              icon={<ClipboardCheck className="w-5 h-5 text-primary" />}
              title="个性化护理提示"
              subtitle="基于老人档案自动生成"
            />
            <CardBody className="pt-2">
              {recentTips.length > 0 ? (
                <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1 scrollbar-thin">
                  {recentTips.map((tip, idx) => (
                    <TipItem key={tip.id} tip={tip} elderName={elders.find((e) => e.id === tip.elderId)?.name} idx={idx} />
                  ))}
                </div>
              ) : (
                <EmptyState icon={<ClipboardCheck className="w-8 h-8" />} title="暂无提示" description="建立老人档案后将自动生成护理提示" />
              )}
            </CardBody>
            <CardFooter>
              <p className="text-xs text-muted-foreground">
                共 <span className="font-semibold text-foreground">{personalTips.length}</span> 条今日提示
              </p>
              <Link to="/elders" className="text-xs font-medium text-primary hover:underline">
                查看全部老人 →
              </Link>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

function TipItem({ tip, elderName, idx }: { tip: PersonalTip; elderName?: string; idx: number }) {
  const Icon = tipIconMap[tip.icon] || Pill;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 + idx * 0.04 }}
      className={cn('p-3.5 rounded-xl border border-border/50 bg-gradient-to-r from-white to-muted/30 hover:shadow-soft transition-all')}
    >
      <div className="flex items-start gap-3">
        <div className={cn('w-9 h-9 shrink-0 rounded-lg flex items-center justify-center', getTipCategoryColor(tip.category))}>
          <Icon className="w-4.5 h-4.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn('text-[11px] px-2 py-0.5 rounded-full font-medium', getTipCategoryColor(tip.category))}>
              {getTipCategoryLabel(tip.category)}
            </span>
            {tip.priority === 'high' && (
              <span className="text-[11px] px-2 py-0.5 rounded-full font-medium bg-danger/10 text-danger">重点关注</span>
            )}
          </div>
          <p className="text-sm text-foreground leading-relaxed">{tip.content}</p>
          {elderName && tip.content.startsWith(elderName) && null}
        </div>
      </div>
    </motion.div>
  );
}
