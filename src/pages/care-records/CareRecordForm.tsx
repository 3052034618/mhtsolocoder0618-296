import { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Save,
  Utensils,
  Pill,
  Smile,
  Activity,
  Heart,
  MessageSquare,
  Calendar,
  UserCircle2,
  AlertTriangle,
  Sparkles,
  Send,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Field, Select, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { todayStr, fmtDateCN } from '@/utils/date';
import { getElderTips } from '@/utils/tips';
import type { MealLevel, MoodLevel } from '@/types';
import { cn } from '@/lib/utils';

const mealLevels: { value: MealLevel; label: string; emoji: string; color: string }[] = [
  { value: 'good', label: '良好', emoji: '😋', color: 'emerald' },
  { value: 'normal', label: '一般', emoji: '🙂', color: 'blue' },
  { value: 'poor', label: '较差', emoji: '😕', color: 'rose' },
];

const moods: { value: MoodLevel; label: string; emoji: string; color: string }[] = [
  { value: 'happy', label: '开心', emoji: '😊', color: 'emerald' },
  { value: 'normal', label: '正常', emoji: '😐', color: 'slate' },
  { value: 'sad', label: '低落', emoji: '😢', color: 'blue' },
  { value: 'irritable', label: '烦躁', emoji: '😠', color: 'rose' },
];

const ACTIVITIES = ['手工操', '棋牌游戏', '书法课', '太极拳', '唱歌', '园艺', '读报', '手工制作', '康复训练', '聊天陪伴', '下午茶', '看电影'];

export function CareRecordForm() {
  const [params] = useSearchParams();
  const elderIdParam = params.get('elderId');
  const navigate = useNavigate();
  const { elders, addCareRecord, personalTips, currentUser, careRecords } = useAppStore();
  const activeElders = elders.filter((e) => e.status === 'active');

  const [form, setForm] = useState({
    elderId: elderIdParam || '',
    date: todayStr(),
    mealBreakfast: 'normal' as MealLevel,
    mealLunch: 'normal' as MealLevel,
    mealDinner: 'normal' as MealLevel,
    medicationTaken: true,
    mood: 'normal' as MoodLevel,
    bloodPressure: '',
    heartRate: '' as string | number,
    activities: [] as string[],
    notes: '',
  });

  useEffect(() => {
    if (form.elderId) {
      const today = todayStr();
      const existing = careRecords.find((r) => r.elderId === form.elderId && r.date === today);
      if (existing) {
        setForm({
          ...form,
          mealBreakfast: existing.mealBreakfast,
          mealLunch: existing.mealLunch,
          mealDinner: existing.mealDinner,
          medicationTaken: existing.medicationTaken,
          mood: existing.mood,
          bloodPressure: existing.bloodPressure || '',
          heartRate: existing.heartRate || '',
          activities: existing.activities,
          notes: existing.notes || '',
        });
      }
    }
  }, [form.elderId]);

  const selectedElder = elders.find((e) => e.id === form.elderId);
  const tips = useMemo(() => (selectedElder ? getElderTips(selectedElder.id, personalTips).slice(0, 5) : []), [selectedElder, personalTips]);

  const set = (k: string, v: any) => setForm({ ...form, [k]: v });

  const toggleActivity = (a: string) => {
    set('activities', form.activities.includes(a) ? form.activities.filter((x) => x !== a) : [...form.activities, a]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.elderId) return;
    addCareRecord({
      ...form,
      heartRate: form.heartRate ? Number(form.heartRate) : undefined,
      recordedBy: currentUser?.id || 'u002',
      recordedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    });
    navigate('/care-records');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/care-records">
          <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" />返回列表</Button>
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium">{form.elderId ? '更新护理记录' : '录入护理记录'}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader
              icon={<UserCircle2 className="w-5 h-5 text-primary" />}
              title="选择老人与日期"
              subtitle="请先选择要记录的老人"
              right={<Badge variant="primary" size="sm"><Calendar className="w-3 h-3" />{fmtDateCN(form.date)}</Badge>}
            />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="老人" required>
                  <Select value={form.elderId} onChange={(e) => set('elderId', e.target.value)}>
                    <option value="">请选择老人...</option>
                    {activeElders.map((e) => (
                      <option key={e.id} value={e.id}>{e.name}（{e.gender === 'male' ? '男' : '女'}·{e.age}岁）</option>
                    ))}
                  </Select>
                </Field>
                <Field label="记录日期">
                  <Input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
                </Field>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader icon={<Utensils className="w-5 h-5 text-emerald-500" />} title="用餐情况" subtitle="请记录老人三餐进食情况" />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['mealBreakfast', 'mealLunch', 'mealDinner'] as const).map((key, idx) => (
                  <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
                    <label className="text-sm font-medium mb-3 block">
                      {({ mealBreakfast: '早餐', mealLunch: '午餐', mealDinner: '晚餐' } as any)[key]}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {mealLevels.map((m) => {
                        const active = form[key] === m.value;
                        return (
                          <button
                            key={m.value}
                            type="button"
                            onClick={() => set(key, m.value)}
                            className={cn(
                              'p-3 rounded-xl border-2 text-center transition-all',
                              active
                                ? `border-${m.color}-400 bg-${m.color}-50`
                                : 'border-border bg-card hover:border-primary/40',
                            )}
                            style={active ? {
                              borderColor: m.color === 'emerald' ? '#34d399' : m.color === 'blue' ? '#60a5fa' : '#fb7185',
                              backgroundColor: m.color === 'emerald' ? 'rgb(236 253 245)' : m.color === 'blue' ? 'rgb(239 246 255)' : 'rgb(255 241 242)',
                            } : undefined}
                          >
                            <p className="text-2xl mb-0.5">{m.emoji}</p>
                            <p className={cn('text-xs font-medium', active && 'text-foreground font-semibold')}>{m.label}</p>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader icon={<Pill className="w-5 h-5 text-blue-500" />} title="服药与健康监测" />
            <CardBody>
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium mb-3 block">服药状态</label>
                  <div className="grid grid-cols-2 gap-3 max-w-md">
                    <button
                      type="button"
                      onClick={() => set('medicationTaken', true)}
                      className={cn('p-4 rounded-xl border-2 text-left transition-all', form.medicationTaken ? 'border-emerald-400 bg-emerald-50' : 'border-border hover:border-emerald-300')}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="success"><Pill className="w-3 h-3" />已服用</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">按时按量服用了所有药物</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => set('medicationTaken', false)}
                      className={cn('p-4 rounded-xl border-2 text-left transition-all', !form.medicationTaken ? 'border-rose-400 bg-rose-50' : 'border-border hover:border-rose-300')}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="warning"><AlertTriangle className="w-3 h-3" />未服用</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">未服或漏服部分药物</p>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="血压（mmHg）">
                    <Input placeholder="如 120/80" value={form.bloodPressure} onChange={(e) => set('bloodPressure', e.target.value)} />
                  </Field>
                  <Field label="心率（次/分）">
                    <Input type="number" placeholder="如 75" value={form.heartRate} onChange={(e) => set('heartRate', e.target.value)} />
                  </Field>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader icon={<Smile className="w-5 h-5 text-amber-500" />} title="情绪状态与活动参与" />
            <CardBody>
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium mb-3 block">今日整体情绪</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {moods.map((m) => {
                      const active = form.mood === m.value;
                      return (
                        <button
                          key={m.value}
                          type="button"
                          onClick={() => set('mood', m.value)}
                          className={cn(
                            'p-4 rounded-xl border-2 text-center transition-all hover:scale-[1.02]',
                            active ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40',
                          )}
                        >
                          <p className="text-3xl mb-1">{m.emoji}</p>
                          <p className={cn('text-sm font-medium', active && 'text-primary')}>{m.label}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium">参与的活动 <span className="text-xs text-muted-foreground ml-1">（多选，已选{form.activities.length}项）</span></label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ACTIVITIES.map((a) => {
                      const active = form.activities.includes(a);
                      return (
                        <button
                          key={a}
                          type="button"
                          onClick={() => toggleActivity(a)}
                          className={cn(
                            'px-4 py-2 rounded-full text-sm font-medium border-2 transition-all',
                            active ? 'bg-emerald-500 text-white border-emerald-500 shadow-card' : 'bg-card border-border text-muted-foreground hover:border-emerald-300 hover:text-emerald-600',
                          )}
                        >
                          🎯 {a}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader icon={<MessageSquare className="w-5 h-5 text-purple-500" />} title="备注说明（可选）" subtitle="记录其他需要关注的情况" />
            <CardBody>
              <Textarea rows={4} placeholder="请记录今日观察到的其他情况、特殊需求、家属沟通内容等..." value={form.notes} onChange={(e) => set('notes', e.target.value)} />
            </CardBody>
          </Card>

          <div className="flex justify-end gap-3 sticky bottom-6 z-10">
            <Link to="/care-records"><Button type="button" variant="ghost">取消</Button></Link>
            <Button type="submit" size="lg" disabled={!form.elderId}>
              <Save className="w-4 h-4" />保存记录
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>

        <div className="space-y-6 lg:sticky lg:top-6 h-fit">
          {selectedElder ? (
            <Card className="gradient-amber text-white border-none">
              <CardBody className="pb-5">
                <div className="flex items-start gap-4">
                  <img src={selectedElder.photoUrl} alt={selectedElder.name} className="w-16 h-16 rounded-xl object-cover border-2 border-white/50 shadow-soft" />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold">{selectedElder.name}</h3>
                    <p className="text-white/80 text-sm mt-0.5">{selectedElder.gender === 'male' ? '男' : '女'} · {selectedElder.age}岁</p>
                    {selectedElder.chronicDiseases.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {selectedElder.chronicDiseases.map((d) => (
                          <span key={d} className="text-[11px] px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm">
                            {d}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {selectedElder.medications.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/20">
                    <p className="text-xs text-white/80 mb-2">💊 需服用 {selectedElder.medications.length} 种药物</p>
                    <div className="space-y-1.5">
                      {selectedElder.medications.map((m) => (
                        <div key={m.id} className="text-xs text-white/90 flex justify-between">
                          <span>{m.name} {m.dosage}</span>
                          <span className="text-white/70">
                            {({ morning: '早', noon: '中', evening: '晚', night: '夜' } as any)[m.timeOfDay]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>
          ) : (
            <Card padded>
              <div className="text-center py-6">
                <UserCircle2 className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">请先选择老人<br />将显示个性化护理提示</p>
              </div>
            </Card>
          )}

          {tips.length > 0 && (
            <Card>
              <CardHeader icon={<Sparkles className="w-5 h-5 text-primary" />} title="个性化护理提示" subtitle="基于档案自动生成" />
              <CardBody className="pt-0 space-y-2.5">
                {tips.map((t, idx) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-3 rounded-xl bg-muted/50 border border-border/50 text-sm"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <Badge size="sm" variant={t.priority === 'high' ? 'danger' : t.priority === 'medium' ? 'warning' : 'info'}>
                        {t.priority === 'high' ? '重点' : t.priority === 'medium' ? '关注' : '提示'}
                      </Badge>
                    </div>
                    <p className="text-foreground/85 leading-relaxed text-xs">{t.content}</p>
                  </motion.div>
                ))}
              </CardBody>
            </Card>
          )}

          <Card>
            <CardHeader icon={<Heart className="w-5 h-5 text-rose-500" />} title="📋 每日小结" subtitle="保存后自动推送给家属" />
            <CardBody className="pt-0">
              <div className="text-xs text-muted-foreground leading-relaxed p-3 rounded-xl bg-muted/40">
                记录提交后，系统将自动生成今日小结包含：<br />
                ✅ 三餐进食情况<br />
                ✅ 服药状态与健康数据<br />
                ✅ 情绪状态与活动参与<br />
                ✅ 备注与观察信息<br />
                <br />
                <span className="text-primary font-medium">家属将实时收到推送通知</span>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
