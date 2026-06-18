import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  Clock,
  ClipboardCheck,
  CalendarDays,
  Heart,
  Smile,
  Utensils,
  Pill,
  Sparkles,
  ArrowRight,
  ChevronRight,
  UserCircle2,
  Bell,
  Activity,
  FileText,
  Receipt,
  CheckCircle2,
  CalendarClock,
  MapPin,
  Users,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { todayStr, fmtDateCN, fmtWeekday, timeAgo } from '@/utils/date';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';

const mealLabels: any = { good: '😋 良好', normal: '🙂 一般', poor: '😕 较差' };
const moodLabels: any = { happy: '😊 开心', normal: '😐 正常', sad: '😢 低落', irritable: '😠 烦躁' };

export function FamilyHome() {
  const { currentUser, elders, checkins, careRecords, alerts, activities, bills } = useAppStore();
  const today = todayStr();
  const relatedElderIds = currentUser?.relatedElderIds || [];
  const relatedElders = elders.filter((e) => relatedElderIds.includes(e.id) || e.familyUserId === currentUser?.id);
  const defaultElder = relatedElders[0] || elders[0];

  const todayCheckin = defaultElder ? checkins.find((c) => c.elderId === defaultElder.id && c.date === today) : undefined;
  const todayRecord = defaultElder ? careRecords.find((r) => r.elderId === defaultElder.id && r.date === today) : undefined;
  const elderAlerts = alerts.filter((a) => a.elderId === defaultElder?.id && a.status !== 'resolved');
  const unpaidBills = bills.filter((b) => b.elderId === defaultElder?.id && b.status !== 'paid');
  const todayActivities = activities.filter((a) => a.date === today);

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {defaultElder && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl shadow-hover border border-border/50 bg-gradient-to-br from-primary via-primary-light to-warning"
        >
          <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-white/5" />

          <div className="relative p-6 text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img src={defaultElder.photoUrl} className="w-16 h-16 rounded-2xl object-cover border-3 border-white/60 shadow-warm" />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-400 border-2 border-white animate-pulse-soft" />
                </div>
                <div>
                  <p className="text-sm text-white/80">下午好，{currentUser?.name} 👋</p>
                  <h2 className="text-2xl font-bold mt-0.5">{defaultElder.name}</h2>
                  <p className="text-xs text-white/80 mt-0.5">{defaultElder.gender === 'male' ? '男' : '女'} · {defaultElder.age}岁</p>
                </div>
              </div>
              <Link to="/family/records" className="text-white/90 hover:text-white transition-colors">
                <ChevronRight className="w-6 h-6" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <MiniCard
                icon={Clock}
                label="到托状态"
                value={todayCheckin?.status === 'present' ? '✓ 已到托' : todayCheckin?.status === 'leave' ? '请假中' : '未到托'}
                sub={todayCheckin?.checkinTime ? `${todayCheckin.checkinTime}到` : todayCheckin?.status === 'leave' ? '家中有事' : '未签到'}
                tone={todayCheckin?.status === 'present' ? 'emerald' : 'blue'}
              />
              <MiniCard
                icon={Smile}
                label="今日情绪"
                value={todayRecord ? moodLabels[todayRecord.mood]?.split(' ')[1] || '正常' : '—'}
                sub={todayRecord ? moodLabels[todayRecord.mood]?.split(' ')[0] : '暂无'}
                tone="amber"
              />
              <MiniCard
                icon={Pill}
                label="服药状态"
                value={todayRecord ? (todayRecord.medicationTaken ? '✓' : '✗') : '—'}
                sub={todayRecord ? (todayRecord.medicationTaken ? '已服药' : '未服药') : '暂无'}
                tone={todayRecord?.medicationTaken ? 'emerald' : 'rose'}
              />
            </div>

            {todayCheckin?.status === 'present' && todayCheckin.checkoutTime && (
              <div className="mt-4 p-3.5 rounded-2xl bg-white/15 backdrop-blur-sm">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>已离托：{todayCheckin.checkoutTime}</span>
                  </div>
                  <span className="text-white/70 text-xs">服务时长 {calculateDuration(todayCheckin.checkinTime, todayCheckin.checkoutTime)}</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {elderAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="p-4 rounded-2xl bg-rose-50 border border-rose-200"
        >
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-7 h-7 rounded-lg bg-rose-500 text-white flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-rose-800">健康提醒</p>
              <p className="text-xs text-rose-700/80">有 {elderAlerts.length} 条需要您关注</p>
            </div>
          </div>
          <div className="space-y-2">
            {elderAlerts.slice(0, 2).map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-white/80 text-sm">
                <p className="text-foreground leading-relaxed">{a.description}</p>
                <p className="text-xs text-muted-foreground mt-1.5">{timeAgo(a.detectedDate)}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {todayRecord ? (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader
              icon={<Sparkles className="w-5 h-5 text-primary" />}
              title="今日护理小结"
              subtitle="已自动生成并推送"
              right={<Badge variant="success" size="sm"><CheckCircle2 className="w-3 h-3" />已送达</Badge>}
            />
            <CardBody className="pt-2">
              <div className="grid grid-cols-3 gap-2.5">
                <MealCell label="早餐" level={todayRecord.mealBreakfast} />
                <MealCell label="午餐" level={todayRecord.mealLunch} />
                <MealCell label="晚餐" level={todayRecord.mealDinner} />
              </div>

              <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-blue-50 border border-emerald-100">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg gradient-green text-white flex items-center justify-center">
                    <Heart className="w-4 h-4" />
                  </div>
                  <p className="text-sm font-bold text-emerald-800">健康数据</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {todayRecord.bloodPressure ? (
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-blue-500" />
                      <span>血压 <strong className="font-bold">{todayRecord.bloodPressure}</strong></span>
                    </div>
                  ) : null}
                  {todayRecord.heartRate ? (
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-rose-500" />
                      <span>心率 <strong className="font-bold">{todayRecord.heartRate}次/分</strong></span>
                    </div>
                  ) : null}
                </div>
              </div>

              {todayRecord.activities.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">🎯 今日参与活动</p>
                  <div className="flex flex-wrap gap-2">
                    {todayRecord.activities.map((a) => (
                      <span key={a} className="px-3 py-1.5 rounded-full bg-emerald-500 text-white text-sm font-medium shadow-warm">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {todayRecord.notes && (
                <div className="mt-4 p-3.5 rounded-xl bg-muted/50 border border-border/50">
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5" />护理员备注
                  </p>
                  <p className="text-sm leading-relaxed">{todayRecord.notes}</p>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-border/50 text-center">
                <Link to="/family/records">
                  <span className="text-sm font-semibold text-primary inline-flex items-center gap-1 hover:underline">
                    查看历史记录 <ChevronRight className="w-4 h-4" />
                  </span>
                </Link>
              </div>
            </CardBody>
          </Card>
        </motion.div>
      ) : (
        <Card padded>
          <EmptyState icon={<FileText className="w-8 h-8" />} title="今日护理记录更新中" description="护理员录入后将立即推送给您" />
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3.5">
        <Link to="/family/records">
          <Card hover padded={false} className="h-full">
            <CardBody>
              <div className="w-11 h-11 rounded-xl gradient-blue text-white flex items-center justify-center mb-3 shadow-card">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <p className="font-bold">护理记录</p>
              <p className="text-xs text-muted-foreground mt-0.5">历史记录查询</p>
            </CardBody>
          </Card>
        </Link>
        <Link to="/family/activities">
          <Card hover padded={false} className="h-full">
            <CardBody>
              <div className="w-11 h-11 rounded-xl gradient-amber text-white flex items-center justify-center mb-3 shadow-card">
                <CalendarDays className="w-5 h-5" />
              </div>
              <p className="font-bold">活动通知</p>
              <p className="text-xs text-muted-foreground mt-0.5">今日活动 {todayActivities.length} 项</p>
            </CardBody>
          </Card>
        </Link>
        <Link to="/family/bills">
          <Card hover padded={false} className="h-full">
            <CardBody>
              <div className="w-11 h-11 rounded-xl gradient-green text-white flex items-center justify-center mb-3 shadow-card">
                <Receipt className="w-5 h-5" />
              </div>
              <p className="font-bold">账单支付</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {unpaidBills.length > 0 ? `${unpaidBills.length} 笔待支付` : '暂无待支付'}
              </p>
            </CardBody>
          </Card>
        </Link>
        <Card hover padded={false} className="h-full">
          <CardBody>
            <div className="w-11 h-11 rounded-xl gradient-rose text-white flex items-center justify-center mb-3 shadow-card">
              <Phone className="w-5 h-5" />
            </div>
            <p className="font-bold">紧急联系</p>
            <p className="text-xs text-muted-foreground mt-0.5">护理中心电话</p>
          </CardBody>
        </Card>
      </div>

      {todayActivities.length > 0 && (
        <Card>
          <CardHeader icon={<CalendarDays className="w-5 h-5 text-primary" />} title={`${fmtDateCN(new Date())} 今日活动`} right={<Link to="/family/activities" className="text-xs text-primary font-medium flex items-center gap-1">全部 <ChevronRight className="w-3.5 h-3.5" /></Link>} />
          <CardBody className="pt-0 space-y-2.5">
            {todayActivities.map((a, idx) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-3.5 rounded-xl bg-gradient-to-r from-card to-muted/30 border border-border/50"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                    {a.startTime.slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{a.name}</p>
                      <Badge variant="primary" size="sm">{a.startTime}-{a.endTime}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{a.location}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{a.participantIds.length}人参加</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function MiniCard({ icon: Icon, label, value, sub, tone }: any) {
  const toneMap: any = {
    emerald: 'bg-emerald-400/20 text-emerald-50',
    blue: 'bg-sky-400/20 text-sky-50',
    amber: 'bg-amber-400/20 text-amber-50',
    rose: 'bg-rose-400/20 text-rose-50',
  };
  return (
    <div className={cn('p-3 rounded-2xl bg-white/12 backdrop-blur-sm border border-white/10', toneMap[tone])}>
      <Icon className="w-4 h-4 mb-1.5 text-white/90" />
      <p className="text-xs text-white/80">{label}</p>
      <p className="text-lg font-bold text-white mt-0.5 leading-tight">{value}</p>
      {sub && <p className="text-[10px] text-white/70 mt-0.5">{sub}</p>}
    </div>
  );
}

function MealCell({ label, level }: { label: string; level: string }) {
  const cfg: any = {
    good: { c: 'bg-emerald-50 text-emerald-700 border-emerald-100', t: mealLabels[level] },
    normal: { c: 'bg-blue-50 text-blue-700 border-blue-100', t: mealLabels[level] },
    poor: { c: 'bg-rose-50 text-rose-700 border-rose-100', t: mealLabels[level] },
  };
  const c = cfg[level] || cfg.normal;
  return (
    <div className={cn('p-3 rounded-xl border text-center', c.c)}>
      <p className="text-xs opacity-75 mb-1">{label}</p>
      <p className="text-sm font-bold">{c.t}</p>
    </div>
  );
}

function calculateDuration(checkin?: string, checkout?: string) {
  if (!checkin || !checkout) return '';
  const [sh, sm] = checkin.split(':').map(Number);
  const [eh, em] = checkout.split(':').map(Number);
  let mins = (eh * 60 + em) - (sh * 60 + sm);
  if (mins < 0) mins += 24 * 60;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h${m > 0 ? m + 'm' : ''}`;
}
