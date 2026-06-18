import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
  Utensils,
  Pill,
  Smile,
  Activity,
  Heart,
  MessageCircle,
  FileText,
} from 'lucide-react';
import { format, addDays, parseISO, subDays } from 'date-fns';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { todayStr, fmtDateCN } from '@/utils/date';
import { cn } from '@/lib/utils';

const mealLabels: any = { good: '😋 良好', normal: '🙂 一般', poor: '😕 较差' };
const moodLabels: any = { happy: '😊 开心', normal: '😐 正常', sad: '😢 低落', irritable: '😠 烦躁' };

export function FamilyRecords() {
  const { currentUser, elders, careRecords } = useAppStore();
  const relatedElderIds = currentUser?.relatedElderIds || [];
  const relatedElders = elders.filter((e) => relatedElderIds.includes(e.id) || e.familyUserId === currentUser?.id);
  const elder = relatedElders[0] || elders[0];
  const [page, setPage] = useState(0);

  const pageDate = useMemo(() => format(subDays(parseISO(todayStr()), page * 7), 'yyyy-MM-dd'), [page]);

  const records = useMemo(() => {
    return careRecords
      .filter((r) => r.elderId === elder?.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 30);
  }, [careRecords, elder]);

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <Card>
        <CardHeader
          icon={<ClipboardCheck className="w-5 h-5 text-primary" />}
          title="护理记录"
          subtitle={elder ? `${elder.name} 的照护记录（近30天）` : ''}
          right={
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(Math.max(0, page + 1))} disabled={page >= 4} className="w-8 h-8 rounded-lg bg-muted hover:bg-accent flex items-center justify-center disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
              <span className="text-sm font-medium px-2">更早</span>
              <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="w-8 h-8 rounded-lg bg-muted hover:bg-accent flex items-center justify-center disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
            </div>
          }
        />
        <CardBody className="pt-0">
          {records.length > 0 ? (
            <div className="relative">
              <div className="absolute left-[21px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/30 to-transparent" />
              <div className="space-y-5">
                {records.map((r, idx) => {
                  const isToday = r.date === todayStr();
                  return (
                    <motion.div
                      key={r.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.02 }}
                      className="relative pl-12"
                    >
                      <div className={cn(
                        'absolute left-0 top-1 w-11 h-11 rounded-2xl text-white flex flex-col items-center justify-center shadow-warm',
                        isToday ? 'gradient-amber' : 'bg-gradient-to-br from-slate-400 to-slate-500',
                      )}>
                        <p className="text-[10px] leading-none">{r.date.slice(5, 7)}月</p>
                        <p className="text-sm font-bold leading-none mt-0.5">{r.date.slice(8)}</p>
                      </div>

                      <Card padded={false} hover>
                        <CardBody>
                          <div className="flex items-center gap-2 flex-wrap">
                            {isToday && <Badge variant="primary" size="sm">今天</Badge>}
                            <Badge variant={({ happy: 'success', normal: 'info', sad: 'warning', irritable: 'danger' } as any)[r.mood]} size="sm">
                              {moodLabels[r.mood]}
                            </Badge>
                            {r.medicationTaken ? (
                              <Badge variant="success" size="sm"><Pill className="w-3 h-3" />已服药</Badge>
                            ) : (
                              <Badge variant="warning" size="sm">⚠️ 未服药</Badge>
                            )}
                          </div>

                          <div className="mt-3 grid grid-cols-3 gap-2">
                            <MealCell label="早餐" level={r.mealBreakfast} />
                            <MealCell label="午餐" level={r.mealLunch} />
                            <MealCell label="晚餐" level={r.mealDinner} />
                          </div>

                          {(r.bloodPressure || r.heartRate) && (
                            <div className="mt-3 flex items-center gap-4 text-sm">
                              {r.bloodPressure && (
                                <span className="flex items-center gap-1.5 text-muted-foreground">
                                  <Activity className="w-4 h-4 text-blue-500" />
                                  <strong className="text-foreground">{r.bloodPressure}</strong>
                                </span>
                              )}
                              {r.heartRate && (
                                <span className="flex items-center gap-1.5 text-muted-foreground">
                                  <Heart className="w-4 h-4 text-rose-500" />
                                  <strong className="text-foreground">{r.heartRate}次/分</strong>
                                </span>
                              )}
                            </div>
                          )}

                          {r.activities.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-border/50">
                              <p className="text-xs text-muted-foreground mb-1.5">🎯 参与活动</p>
                              <div className="flex flex-wrap gap-1.5">
                                {r.activities.map((a) => (
                                  <span key={a} className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">{a}</span>
                                ))}
                              </div>
                            </div>
                          )}

                          {r.notes && (
                            <div className="mt-3 pt-3 border-t border-border/50">
                              <div className="flex items-start gap-2">
                                <MessageCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                <p className="text-sm text-foreground/80 leading-relaxed">{r.notes}</p>
                              </div>
                            </div>
                          )}
                        </CardBody>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ) : (
            <EmptyState icon={<FileText className="w-10 h-10" />} title="暂无护理记录" description="护理记录将在每日录入后自动推送给您" />
          )}
        </CardBody>
      </Card>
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
    <div className={cn('p-2.5 rounded-xl border text-center', c.c)}>
      <p className="text-[11px] opacity-75 mb-0.5">{label}</p>
      <p className="text-xs font-bold">{c.t}</p>
    </div>
  );
}
