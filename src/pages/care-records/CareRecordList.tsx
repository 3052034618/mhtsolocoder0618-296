import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  Plus,
  Calendar,
  Search,
  Filter,
  Utensils,
  Pill,
  Smile,
  Activity,
  Heart,
  MessageSquare,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { format, addDays, parseISO } from 'date-fns';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { todayStr, fmtDateCN, fmtWeekday } from '@/utils/date';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/utils';

const mealLabels: any = { good: '😋 良好', normal: '🙂 一般', poor: '😕 较差' };
const moodLabels: any = { happy: '😊 开心', normal: '😐 正常', sad: '😢 低落', irritable: '😠 烦躁' };
const mealColors: any = { good: 'bg-emerald-50 text-emerald-700 border-emerald-200', normal: 'bg-blue-50 text-blue-700 border-blue-200', poor: 'bg-rose-50 text-rose-700 border-rose-200' };
const moodColors: any = { happy: 'bg-emerald-50 text-emerald-700', normal: 'bg-slate-50 text-slate-700', sad: 'bg-blue-50 text-blue-700', irritable: 'bg-rose-50 text-rose-700' };

export function CareRecordList() {
  const { careRecords, elders } = useAppStore();
  const navigate = useNavigate();
  const [date, setDate] = useState(todayStr());
  const [elderFilter, setElderFilter] = useState('all');
  const [search, setSearch] = useState('');

  const data = useMemo(() => {
    return careRecords
      .filter((r) => r.date === date && (elderFilter === 'all' || r.elderId === elderFilter))
      .map((r) => ({
        record: r,
        elder: elders.find((e) => e.id === r.elderId),
      }))
      .filter((x) => !search || x.elder?.name.includes(search))
      .sort((a, b) => a.record.recordedAt.localeCompare(b.record.recordedAt));
  }, [careRecords, date, elderFilter, elders, search]);

  const summary = useMemo(() => {
    const list = careRecords.filter((r) => r.date === date);
    return {
      count: list.length,
      mealGood: list.filter((r) => [r.mealBreakfast, r.mealLunch, r.mealDinner].filter((m) => m === 'good').length >= 2).length,
      medication: list.filter((r) => r.medicationTaken).length,
      happy: list.filter((r) => r.mood === 'happy' || r.mood === 'normal').length,
      avgBP: list.filter((r) => r.bloodPressure).length,
    };
  }, [careRecords, date]);

  const changeDate = (d: number) => setDate(format(addDays(parseISO(date), d), 'yyyy-MM-dd'));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">护理记录管理</h1>
          <p className="text-sm text-muted-foreground mt-1">记录老人用餐、服药、情绪和活动，每日小结自动推送给家属</p>
        </div>
        <Button size="lg" onClick={() => navigate('/care-records/new')}>
          <Plus className="w-4.5 h-4.5" />录入护理记录
        </Button>
      </div>

      <Card>
        <CardBody>
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <div className="flex items-center gap-3 shrink-0">
              <button onClick={() => changeDate(-1)} className="w-9 h-9 rounded-xl bg-muted hover:bg-accent flex items-center justify-center transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="text-center min-w-[180px]">
                <p className="text-xl font-bold">{fmtDateCN(date)}</p>
                <p className="text-xs text-muted-foreground">{fmtWeekday(date)}{date === todayStr() && ' · 今天'}</p>
              </div>
              <button onClick={() => changeDate(1)} disabled={date === todayStr()} className="w-9 h-9 rounded-xl bg-muted hover:bg-accent disabled:opacity-40 flex items-center justify-center">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 flex gap-3 items-center flex-wrap">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
                <Input className="pl-10 w-48" placeholder="搜索老人" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Select className="w-48" value={elderFilter} onChange={(e) => setElderFilter(e.target.value)}>
                <option value="all">全部老人</option>
                {elders.filter((e) => e.status === 'active').map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </Select>
            </div>
            <div className="flex gap-2">
              <Badge variant="success" size="sm">📝 {summary.count}条记录</Badge>
              <Badge variant="primary" size="sm">💊 服药率{summary.count ? Math.round((summary.medication / summary.count) * 100) : 0}%</Badge>
            </div>
          </div>
        </CardBody>
      </Card>

      {data.length > 0 ? (
        <div className="space-y-4">
          {data.map(({ record, elder }, idx) => elder && (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
            >
              <Card hover padded={false}>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-start gap-4">
                      <Link to={`/elders/${elder.id}`}>
                        <img src={elder.photoUrl} className="w-14 h-14 rounded-xl object-cover border-2 border-white shadow-soft hover:ring-2 hover:ring-primary/50 transition-all" />
                      </Link>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <Link to={`/elders/${elder.id}`} className="text-lg font-semibold hover:text-primary transition-colors">
                            {elder.name}
                          </Link>
                          <span className="text-xs text-muted-foreground">{elder.gender === 'male' ? '男' : '女'}·{elder.age}岁</span>
                          <Badge className={moodColors[record.mood]} size="sm">{moodLabels[record.mood]}</Badge>
                          {record.medicationTaken ? (
                            <Badge variant="success" size="sm">💊 已服药</Badge>
                          ) : (
                            <Badge variant="warning" size="sm">⚠️ 未服药</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">记录时间：{record.recordedAt} · 护理员：{record.recordedBy}</p>
                        {record.bloodPressure && (
                          <div className="mt-2 flex items-center gap-4">
                            <span className="text-xs flex items-center gap-1.5 text-muted-foreground">
                              <Heart className="w-3.5 h-3.5 text-rose-500" />
                              血压 <strong className="text-foreground">{record.bloodPressure}</strong> mmHg
                            </span>
                            <span className="text-xs flex items-center gap-1.5 text-muted-foreground">
                              <Activity className="w-3.5 h-3.5 text-blue-500" />
                              心率 <strong className="text-foreground">{record.heartRate}</strong> 次/分
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/care-records/new?elderId=${elder.id}`}>
                        <Button variant="secondary" size="sm">
                          继续记录 <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-px bg-border/50">
                  <div className={cn('p-4 bg-card', mealColors[record.mealBreakfast])}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <Utensils className="w-4 h-4" />
                      <span className="text-xs font-medium opacity-70">早餐</span>
                    </div>
                    <p className="font-bold">{mealLabels[record.mealBreakfast]}</p>
                  </div>
                  <div className={cn('p-4 bg-card', mealColors[record.mealLunch])}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <Utensils className="w-4 h-4" />
                      <span className="text-xs font-medium opacity-70">午餐</span>
                    </div>
                    <p className="font-bold">{mealLabels[record.mealLunch]}</p>
                  </div>
                  <div className={cn('p-4 bg-card', mealColors[record.mealDinner])}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <Utensils className="w-4 h-4" />
                      <span className="text-xs font-medium opacity-70">晚餐</span>
                    </div>
                    <p className="font-bold">{mealLabels[record.mealDinner]}</p>
                  </div>
                </div>

                {record.activities.length > 0 && (
                  <div className="p-4 border-t border-border/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Smile className="w-4 h-4 text-primary" />
                      <span className="text-xs font-medium text-muted-foreground">今日参与活动（{record.activities.length}项）</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {record.activities.map((a) => (
                        <span key={a} className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                          🎯 {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {record.notes && (
                  <div className="p-4 border-t border-border/50 bg-muted/30">
                    <div className="flex items-start gap-2">
                      <MessageSquare className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{record.notes}</p>
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <Card padded>
          <EmptyState
            icon={<FileText className="w-10 h-10" />}
            title={date === todayStr() ? '今日暂无护理记录' : '该日期暂无记录'}
            description={date === todayStr() ? '请为今日在托老人录入护理情况' : '请选择其他日期查看'}
            action={
              date === todayStr() ? (
                <Button size="lg" onClick={() => navigate('/care-records/new')}>
                  <Plus className="w-4 h-4" />开始录入
                </Button>
              ) : undefined
            }
          />
        </Card>
      )}
    </div>
  );
}
