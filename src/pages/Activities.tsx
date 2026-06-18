import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Users,
  Bell,
  Edit2,
  Trash2,
  Dumbbell,
  Gamepad2,
  BookOpen,
  Users as UsersIcon,
  HeartHandshake,
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { format, parseISO, startOfWeek, addWeeks, eachDayOfInterval, endOfWeek, isSameDay } from 'date-fns';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Field, Select, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { todayStr, fmtDateCN, fmtWeekday } from '@/utils/date';
import { cn } from '@/lib/utils';
import type { Activity } from '@/types';

const categories = [
  { key: 'exercise', label: '运动锻炼', icon: Dumbbell, bg: 'bg-emerald-50', text: 'text-emerald-600', bar: 'bg-emerald-500' },
  { key: 'game', label: '游戏娱乐', icon: Gamepad2, bg: 'bg-blue-50', text: 'text-blue-600', bar: 'bg-blue-500' },
  { key: 'education', label: '学习交流', icon: BookOpen, bg: 'bg-purple-50', text: 'text-purple-600', bar: 'bg-purple-500' },
  { key: 'social', label: '社交活动', icon: UsersIcon, bg: 'bg-rose-50', text: 'text-rose-600', bar: 'bg-rose-500' },
  { key: 'therapy', label: '康复治疗', icon: HeartHandshake, bg: 'bg-amber-50', text: 'text-amber-600', bar: 'bg-amber-500' },
];

const catMap: any = Object.fromEntries(categories.map((c) => [c.key, c]));

export function Activities() {
  const { activities, elders, addActivity, deleteActivity, updateActivity } = useAppStore();
  const today = todayStr();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [modalOpen, setModalOpen] = useState<Activity | null | 'new'>(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [form, setForm] = useState<any>({
    name: '', date: today, startTime: '09:00', endTime: '10:00', location: '',
    description: '', category: 'exercise', participantIds: [], notifyFamily: true,
  });

  const weekDays = eachDayOfInterval({ start: weekStart, end: endOfWeek(weekStart, { weekStartsOn: 1 }) });
  const [selectedDate, setSelectedDate] = useState(today);

  const filtered = useMemo(() => {
    return activities
      .filter((a) => {
        const matchDate = isSameDay(parseISO(a.date), parseISO(selectedDate));
        const matchCat = catFilter === 'all' || a.category === catFilter;
        const matchSearch = !search || a.name.includes(search) || a.location.includes(search);
        return matchDate && matchCat && matchSearch;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [activities, selectedDate, catFilter, search]);

  const weekActivities = useMemo(() => {
    const map: Record<string, Activity[]> = {};
    activities.forEach((a) => {
      const d = a.date;
      if (!map[d]) map[d] = [];
      map[d].push(a);
    });
    return map;
  }, [activities]);

  const activeElders = elders.filter((e) => e.status === 'active');

  const toggleParticipant = (id: string) => {
    setForm({
      ...form,
      participantIds: form.participantIds.includes(id)
        ? form.participantIds.filter((x: string) => x !== id)
        : [...form.participantIds, id],
    });
  };

  const openNew = () => {
    setForm({
      name: '', date: selectedDate, startTime: '09:00', endTime: '10:00', location: '多功能厅',
      description: '', category: 'exercise', participantIds: [], notifyFamily: true,
    });
    setModalOpen('new');
  };

  const openEdit = (a: Activity) => { setForm({ ...a }); setModalOpen(a); };

  const handleSave = () => {
    if (!form.name) return;
    if (modalOpen === 'new') {
      addActivity(form);
    } else if (modalOpen && typeof modalOpen === 'object') {
      updateActivity(modalOpen.id, form);
    }
    setModalOpen(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">活动排期管理</h1>
          <p className="text-sm text-muted-foreground mt-1">提前录入活动日程，自动通知家属配合</p>
        </div>
        <Button size="lg" onClick={openNew}>
          <Plus className="w-4.5 h-4.5" />新增活动
        </Button>
      </div>

      <Card>
        <CardHeader
          icon={<CalendarDays className="w-5 h-5 text-primary" />}
          title="本周活动日历"
          right={
            <div className="flex items-center gap-2">
              <button onClick={() => setWeekStart(addWeeks(weekStart, -1))} className="w-9 h-9 rounded-xl bg-muted hover:bg-accent flex items-center justify-center">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm font-medium min-w-[160px] text-center">
                {format(weekStart, 'M月d日')} - {format(endOfWeek(weekStart, { weekStartsOn: 1 }), 'M月d日')}
              </span>
              <button onClick={() => setWeekStart(addWeeks(weekStart, 1))} className="w-9 h-9 rounded-xl bg-muted hover:bg-accent flex items-center justify-center">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          }
        />
        <CardBody className="pt-0">
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day, idx) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const isToday = dateStr === today;
              const isSelected = dateStr === selectedDate;
              const acts = weekActivities[dateStr] || [];
              return (
                <motion.button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  whileHover={{ y: -2 }}
                  className={cn(
                    'p-3 rounded-2xl border-2 text-left transition-all min-h-[110px] relative overflow-hidden',
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-warm'
                      : isToday ? 'border-primary/30 bg-primary/[0.03]' : 'border-border/40 hover:border-primary/30 bg-card',
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className={cn('text-xs font-medium', isSelected ? 'text-primary' : 'text-muted-foreground')}>
                        {['一','二','三','四','五','六','日'][idx]}
                      </p>
                      <p className={cn('text-2xl font-bold', isSelected || isToday ? 'text-foreground' : '')}>{format(day, 'd')}</p>
                    </div>
                    {isToday && <Badge variant="primary" size="sm">今天</Badge>}
                  </div>
                  <div className="space-y-1">
                    {acts.slice(0, 2).map((a) => {
                      const cfg = catMap[a.category] || categories[0];
                      const I = cfg.icon;
                      return (
                        <div key={a.id} className={cn('text-[10px] truncate px-2 py-1 rounded-lg truncate font-medium flex items-center gap-1', cfg.bg, cfg.text)}>
                          <I className="w-3 h-3 shrink-0" />
                          <span className="truncate">{a.startTime} {a.name}</span>
                        </div>
                      );
                    })}
                    {acts.length > 2 && <p className="text-[10px] text-muted-foreground">+{acts.length - 2}项活动</p>}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          icon={<Sparkles className="w-5 h-5 text-primary" />}
          title={`${fmtDateCN(selectedDate)} ${fmtWeekday(selectedDate)} · 活动详情`}
          subtitle={`共 ${filtered.length} 项活动`}
          right={
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
                <Input className="pl-10 w-44" placeholder="搜索活动..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Select className="w-36" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                <option value="all">全部类型</option>
                {categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
              </Select>
            </div>
          }
        />
        <CardBody className="pt-0">
          {filtered.length > 0 ? (
            <div className="space-y-3">
              {filtered.map((a, idx) => {
                const cfg = catMap[a.category] || categories[0];
                const I = cfg.icon;
                return (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <Card hover padded={false}>
                      <CardBody>
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="flex items-start gap-4 flex-1 min-w-0">
                            <div className={cn('w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center', cfg.bg)}>
                              <I className={cn('w-7 h-7', cfg.text)} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-lg font-semibold">{a.name}</h3>
                                <Badge variant="primary" size="sm" className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {a.startTime} - {a.endTime}
                                </Badge>
                                <Badge variant="success" size="sm">{cfg.label}</Badge>
                                {a.notifyFamily && (
                                  <Badge variant="warning" size="sm"><Bell className="w-3 h-3" />已通知家属</Badge>
                                )}
                              </div>
                              <div className="mt-2 flex items-center gap-4 flex-wrap text-sm text-muted-foreground">
                                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{a.location}</span>
                                <span className="flex items-center gap-1.5"><Users className="w-4 h-4" />{a.participantIds.length}/{activeElders.length} 人参加</span>
                              </div>
                              {a.description && <p className="mt-2 text-sm text-foreground/75">{a.description}</p>}
                              {a.participantIds.length > 0 && (
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                  <span className="text-xs text-muted-foreground">参与者：</span>
                                  <div className="flex -space-x-2">
                                    {a.participantIds.slice(0, 5).map((pid) => {
                                      const e = elders.find((x) => x.id === pid);
                                      return e ? (
                                        <img key={pid} src={e.photoUrl} alt={e.name} className="w-7 h-7 rounded-full border-2 border-white shadow-soft" title={e.name} />
                                      ) : null;
                                    })}
                                  </div>
                                  {a.participantIds.length > 5 && (
                                    <span className="text-xs text-muted-foreground ml-1">+{a.participantIds.length - 5}人</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button variant="ghost" size="sm" onClick={() => openEdit(a)}>
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="text-danger hover:text-danger hover:bg-danger/10" onClick={() => deleteActivity(a.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<Calendar className="w-10 h-10" />}
              title={fmtDateCN(selectedDate) + '暂无活动'}
              description="点击上方按钮添加新活动"
              action={<Button onClick={openNew}><Plus className="w-4 h-4" />新增活动</Button>}
            />
          )}
        </CardBody>
      </Card>

      <Modal
        open={!!modalOpen}
        onClose={() => setModalOpen(null)}
        title={modalOpen === 'new' ? '新增活动排期' : '编辑活动'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(null)}>取消</Button>
            <Button onClick={handleSave}><CheckCircle2 className="w-4 h-4" />保存活动</Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="活动名称" required>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如：晨间手工操" />
            </Field>
            <Field label="活动类型">
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
              </Select>
            </Field>
            <Field label="活动日期" required>
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="开始时间">
                <Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
              </Field>
              <Field label="结束时间">
                <Input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
              </Field>
            </div>
            <Field label="活动地点" className="md:col-span-2">
              <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="如：多功能厅、棋牌室" />
            </Field>
          </div>
          <Field label="活动描述">
            <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="简要描述活动内容" />
          </Field>

          <div>
            <label className="label-base">参与老人 <span className="text-xs text-muted-foreground ml-1">（可多选）</span></label>
            <div className="p-4 rounded-xl bg-muted/40 max-h-48 overflow-y-auto scrollbar-thin">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                {activeElders.map((e) => {
                  const checked = form.participantIds.includes(e.id);
                  return (
                    <label key={e.id} className={cn(
                      'flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition-all',
                      checked ? 'bg-white shadow-card' : 'hover:bg-white/60',
                    )}>
                      <input type="checkbox" checked={checked} onChange={() => toggleParticipant(e.id)} className="w-4 h-4 rounded text-primary focus:ring-primary" />
                      <img src={e.photoUrl} className="w-8 h-8 rounded-lg object-cover" />
                      <span className="text-sm font-medium">{e.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-blue-50/60 border border-blue-100 cursor-pointer">
            <input type="checkbox" checked={form.notifyFamily} onChange={(e) => setForm({ ...form, notifyFamily: e.target.checked })} className="w-4 h-4 rounded text-primary" />
            <div>
              <p className="text-sm font-medium text-blue-800">通知家属</p>
              <p className="text-xs text-blue-700/70">保存后自动通知相关家属查看活动信息</p>
            </div>
          </label>
        </div>
      </Modal>
    </div>
  );
}
