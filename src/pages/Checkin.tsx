import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  CalendarClock,
  Search,
  ChevronLeft,
  ChevronRight,
  Camera,
  Phone,
  UserCircle2,
  Check,
  X,
  FileText,
  Users,
  Clock,
} from 'lucide-react';
import { addDays, format, parseISO, subDays } from 'date-fns';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { todayStr, fmtDateCN, fmtWeekday, nowTimeStr } from '@/utils/date';
import { cn } from '@/lib/utils';
import type { Elder, CheckinStatus } from '@/types';
import { EmptyState } from '@/components/ui/EmptyState';

export function Checkin() {
  const { elders, checkins, addCheckin, updateCheckin, currentUser } = useAppStore();
  const [date, setDate] = useState(todayStr());
  const [search, setSearch] = useState('');
  const [verifyOpen, setVerifyOpen] = useState<Elder | null>(null);

  const activeElders = elders.filter((e) => e.status === 'active');
  const isToday = date === todayStr();

  const stats = useMemo(() => {
    const todayCIs = checkins.filter((c) => c.date === date);
    return {
      total: activeElders.length,
      present: todayCIs.filter((c) => c.status === 'present').length,
      absent: todayCIs.filter((c) => c.status === 'absent').length,
      leave: todayCIs.filter((c) => c.status === 'leave').length,
      remaining: activeElders.length - todayCIs.length,
    };
  }, [checkins, date, activeElders]);

  const data = useMemo(() => {
    const list = activeElders.filter((e) => !search || e.name.includes(search));
    return list.map((e) => ({
      elder: e,
      checkin: checkins.find((c) => c.date === date && c.elderId === e.id),
    }));
  }, [activeElders, checkins, date, search]);

  const handleQuickAction = (elder: Elder, status: CheckinStatus) => {
    const existing = checkins.find((c) => c.date === date && c.elderId === elder.id);
    const payload = {
      elderId: elder.id,
      date,
      status,
      checkinTime: status === 'present' ? (existing?.checkinTime || nowTimeStr()) : undefined,
      checkoutTime: status === 'present' ? existing?.checkoutTime : undefined,
      verifiedBy: currentUser?.id || 'u001',
    };
    if (existing) updateCheckin(existing.id, payload);
    else addCheckin(payload);
  };

  const handleCheckout = (elderId: string) => {
    const existing = checkins.find((c) => c.date === date && c.elderId === elderId);
    if (existing) updateCheckin(existing.id, { checkoutTime: nowTimeStr() });
  };

  const changeDate = (delta: number) => {
    setDate(format(addDays(parseISO(date), delta), 'yyyy-MM-dd'));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">签到管理看板</h1>
          <p className="text-sm text-muted-foreground mt-1">老人到托核认 · 照片身份核验 · 签到状态实时同步家属</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
            <Input placeholder="搜索姓名..." className="pl-10 w-48" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      <Card>
        <CardBody>
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <div className="flex items-center gap-3 md:shrink-0">
              <button onClick={() => changeDate(-1)} className="w-9 h-9 rounded-xl bg-muted hover:bg-accent flex items-center justify-center transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="text-center min-w-[180px]">
                <p className="text-xl font-bold">{fmtDateCN(date)}</p>
                <p className="text-xs text-muted-foreground">{fmtWeekday(date)}{isToday && ' · 今天'}</p>
              </div>
              <button
                onClick={() => changeDate(1)}
                disabled={isToday}
                className="w-9 h-9 rounded-xl bg-muted hover:bg-accent disabled:opacity-40 flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-3">
              <StatCard label="应到人数" value={stats.total} icon={Users} color="text-muted-foreground bg-muted" />
              <StatCard label="已到托" value={stats.present} icon={CheckCircle2} color="text-emerald-600 bg-emerald-50" gradient="gradient-green" />
              <StatCard label="请假" value={stats.leave} icon={CalendarClock} color="text-warning-foreground bg-warning-light" gradient="" />
              <StatCard label="未到托" value={stats.absent + stats.remaining} icon={XCircle} color="text-danger bg-danger-light" gradient="" />
              <StatCard label="到托率" value={`${stats.total ? Math.round((stats.present / stats.total) * 100) : 0}%`} icon={Clock} color="text-primary bg-primary/10" gradient="" />
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          icon={<CalendarDays className="w-5 h-5 text-primary" />}
          title={`当日签到列表（${data.length}人）`}
          right={
            <div className="flex gap-2">
              <Badge variant="success" size="sm"><CheckCircle2 className="w-3 h-3" />点击卡片进行核认</Badge>
            </div>
          }
        />
        <CardBody className="pt-2">
          {data.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {data.map(({ elder, checkin }, idx) => (
                <motion.div
                  key={elder.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                >
                  <div
                    className={cn(
                      'card-hover p-4 relative overflow-hidden cursor-pointer group',
                      !checkin && isToday && 'ring-2 ring-dashed ring-primary/30',
                    )}
                    onClick={() => isToday && !checkin && setVerifyOpen(elder)}
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative shrink-0">
                        <img src={elder.photoUrl} alt={elder.name} className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow-soft" />
                        <div className="absolute -bottom-1 -right-1">
                          {checkin ? (
                            <StatusBadge status={checkin.status} />
                          ) : isToday ? (
                            <Badge variant="gray" size="sm"><Clock className="w-3 h-3" />待核认</Badge>
                          ) : (
                            <StatusBadge status="absent" />
                          )}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold">{elder.name}</h4>
                              <span className="text-xs text-muted-foreground">{elder.gender === 'male' ? '男' : '女'}·{elder.age}岁</span>
                            </div>
                            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                              <Phone className="w-3 h-3" />
                              {elder.phone}
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            {checkin?.checkinTime && <p className="text-xs font-medium text-emerald-600">到托 {checkin.checkinTime}</p>}
                            {checkin?.checkoutTime && <p className="text-xs text-muted-foreground">离托 {checkin.checkoutTime}</p>}
                            {!checkin?.checkinTime && isToday && (
                              <span className="text-xs text-primary/70 group-hover:text-primary transition-colors">
                                点击核认 →
                              </span>
                            )}
                          </div>
                        </div>

                        {isToday && (
                          <div className="mt-3 pt-3 border-t border-border/50 flex gap-2">
                            <button
                              onClick={(e) => { e.stopPropagation(); handleQuickAction(elder, 'present'); }}
                              className={cn(
                                'flex-1 text-xs px-2.5 py-1.5 rounded-lg flex items-center justify-center gap-1 font-medium transition-all',
                                checkin?.status === 'present' ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
                              )}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />已到托
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleQuickAction(elder, 'leave'); }}
                              className={cn(
                                'flex-1 text-xs px-2.5 py-1.5 rounded-lg flex items-center justify-center gap-1 font-medium transition-all',
                                checkin?.status === 'leave' ? 'bg-warning text-warning-foreground' : 'bg-warning-light text-warning-foreground hover:bg-warning/20',
                              )}
                            >
                              <CalendarClock className="w-3.5 h-3.5" />请假
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleQuickAction(elder, 'absent'); }}
                              className={cn(
                                'flex-1 text-xs px-2.5 py-1.5 rounded-lg flex items-center justify-center gap-1 font-medium transition-all',
                                checkin?.status === 'absent' ? 'bg-danger text-white' : 'bg-danger-light text-danger hover:bg-danger/10',
                              )}
                            >
                              <XCircle className="w-3.5 h-3.5" />未到托
                            </button>
                            {checkin?.status === 'present' && !checkin.checkoutTime && (
                              <button
                                onClick={(e) => { e.stopPropagation(); handleCheckout(elder.id); }}
                                className="text-xs px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 flex items-center justify-center gap-1 font-medium transition-all"
                                title="办理离托"
                              >
                                离托
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<CalendarDays className="w-10 h-10" />} title="暂无数据" description="没有匹配的老人" />
          )}
        </CardBody>
      </Card>

      <AnimatePresence>
        {verifyOpen && (
          <VerifyModal
            elder={verifyOpen}
            onClose={() => setVerifyOpen(null)}
            onConfirm={() => {
              handleQuickAction(verifyOpen, 'present');
              setVerifyOpen(null);
            }}
            onLeave={() => {
              handleQuickAction(verifyOpen, 'leave');
              setVerifyOpen(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, gradient }: any) {
  return (
    <div className="relative rounded-2xl p-4 bg-gradient-to-br from-card to-muted/30 border border-border/50 overflow-hidden group hover:shadow-hover transition-all">
      {gradient && <div className={`absolute -top-3 -right-3 w-16 h-16 rounded-full blur-xl opacity-20 ${gradient}`} />}
      <div className="flex items-center gap-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', color)}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold mt-0.5">{value}</p>
        </div>
      </div>
    </div>
  );
}

function VerifyModal({ elder, onClose, onConfirm, onLeave }: any) {
  return (
    <Modal
      open={true}
      onClose={onClose}
      size="md"
      title="签到身份核认"
      subtitle="请对照照片确认老人身份"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}><X className="w-4 h-4" />取消</Button>
          <Button variant="secondary" onClick={onLeave}><CalendarClock className="w-4 h-4" />标记请假</Button>
          <Button onClick={onConfirm} size="lg"><Camera className="w-4 h-4" />核认无误，签到</Button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="relative rounded-2xl overflow-hidden border-4 border-primary/30 bg-gradient-to-br from-primary/10 to-warning/10 p-6">
          <div className="absolute top-3 left-3">
            <Badge variant="primary"><Camera className="w-3 h-3" />照片比对</Badge>
          </div>
          <div className="absolute top-3 right-3 animate-pulse-soft">
            <Badge variant="success"><Check className="w-3 h-3" />身份核验中</Badge>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 justify-center mt-6">
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-2">现场照片</p>
              <div className="w-36 h-40 rounded-xl overflow-hidden bg-muted flex items-center justify-center relative">
                <img src={elder.photoUrl} alt="" className="w-full h-full object-cover blur-sm scale-110" />
                <div className="absolute inset-0 flex items-center justify-center bg-primary/5 backdrop-blur-[2px]">
                  <div className="text-center">
                    <Camera className="w-10 h-10 text-primary mx-auto mb-2" />
                    <p className="text-xs text-primary/80 font-medium">📷 请对准摄像头</p>
                  </div>
                </div>
                <div className="absolute inset-3 border-2 border-dashed border-primary/40 rounded-lg animate-pulse-soft" />
              </div>
            </div>
            <div className="text-3xl font-bold text-primary/60">VS</div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-2">档案照片</p>
              <img src={elder.photoUrl} alt={elder.name} className="w-36 h-40 rounded-xl object-cover shadow-soft border-2 border-white" />
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-white/80 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UserCircle2 className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-bold text-lg">{elder.name}</p>
                  <p className="text-xs text-muted-foreground">档案编号：{elder.id.toUpperCase()} · {elder.gender === 'male' ? '男' : '女'} · {elder.age}岁</p>
                </div>
              </div>
              <Badge variant="success" className="text-sm px-3 py-1">
                相似度 98.7%
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 rounded-xl bg-muted/50">
            <p className="text-xs text-muted-foreground">联系电话</p>
            <p className="font-medium mt-0.5">{elder.phone}</p>
          </div>
          <div className="p-3 rounded-xl bg-muted/50">
            <p className="text-xs text-muted-foreground">紧急联系人</p>
            <p className="font-medium mt-0.5">{elder.emergencyContactName}（{elder.emergencyContactRelation}）</p>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 col-span-2">
            <p className="text-xs text-rose-600 font-medium mb-1">⚠️ 护理注意</p>
            <p className="text-xs text-rose-700 leading-relaxed">
              {elder.chronicDiseases.length > 0 && `慢性病：${elder.chronicDiseases.join('、')}；`}
              {elder.medications.length > 0 && `需服用${elder.medications.length}种药物；`}
              {elder.dietaryRestrictions.length > 0 && `饮食禁忌${elder.dietaryRestrictions.length}项`}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
