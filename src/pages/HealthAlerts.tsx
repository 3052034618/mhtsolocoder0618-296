import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Heart,
  HeartPulse,
  Brain,
  Pill,
  Clock,
  Filter,
  CheckCircle2,
  UserCircle2,
  MessageSquare,
  ChevronRight,
  Shield,
  ArrowRight,
  CheckCircle,
  RefreshCw,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select, Field, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { getAlertTypeLabel, getAlertSeverityLabel, getAlertSeverityColor, getAlertStatusLabel, getAlertStatusColor } from '@/utils/alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';
import { fmtDateCN } from '@/utils/date';
import type { HealthAlert } from '@/types';

const typeIcons: Record<string, any> = {
  blood_pressure: HeartPulse,
  mood: Brain,
  medication: Pill,
  health: Heart,
};

export function HealthAlerts() {
  const { alerts, elders, updateAlert, currentUser, regenerateAlerts } = useAppStore();
  const [filter, setFilter] = useState({ status: 'all', severity: 'all', type: 'all' });
  const [selected, setSelected] = useState<HealthAlert | null>(null);
  const [note, setNote] = useState('');

  const filtered = alerts.filter((a) => {
    return (
      (filter.status === 'all' || a.status === filter.status) &&
      (filter.severity === 'all' || a.severity === filter.severity) &&
      (filter.type === 'all' || a.type === filter.type)
    );
  });

  const stats = {
    pending: alerts.filter((a) => a.status === 'pending').length,
    processing: alerts.filter((a) => a.status === 'processing').length,
    resolved: alerts.filter((a) => a.status === 'resolved').length,
    high: alerts.filter((a) => a.severity === 'high').length,
  };

  const handleProcess = (alert: HealthAlert, nextStatus: 'processing' | 'resolved') => {
    updateAlert(alert.id, {
      status: nextStatus,
      handledBy: currentUser?.id,
      handleNotes: note,
      handledAt: new Date().toISOString().slice(0, 10),
    });
    setSelected(null);
    setNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">健康异常监测</h1>
          <p className="text-sm text-muted-foreground mt-1">系统自动检测异常并提醒负责人跟进处理</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => regenerateAlerts()}>
            <RefreshCw className="w-4 h-4" />重新检测
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { l: '待处理', v: stats.pending, i: AlertTriangle, c: 'gradient-rose', p: 'pending' },
          { l: '处理中', v: stats.processing, i: Clock, c: 'gradient-blue', p: 'processing' },
          { l: '已解决', v: stats.resolved, i: CheckCircle2, c: 'gradient-green', p: 'resolved' },
          { l: '高优先级', v: stats.high, i: Shield, c: 'gradient-purple', p: 'high' },
        ].map((s, idx) => {
          const I = s.i;
          return (
            <motion.div
              key={s.l}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -2 }}
              onClick={() => setFilter({ ...filter, status: s.p === 'high' ? 'all' : s.p, severity: s.p === 'high' ? 'high' : 'all' })}
              className="card-base p-4 relative overflow-hidden cursor-pointer"
            >
              <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-15 blur-xl ${s.c}`} />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">{s.l}</p>
                  <div className={`w-9 h-9 rounded-xl ${s.c} text-white flex items-center justify-center`}>
                    <I className="w-5 h-5" />
                  </div>
                </div>
                <p className="mt-2 text-3xl font-bold">{s.v}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Card>
        <CardHeader
          icon={<Filter className="w-5 h-5 text-primary" />}
          title="筛选条件"
          right={
            <div className="flex gap-2">
              <Badge variant="primary" size="sm">共 {filtered.length} 条</Badge>
            </div>
          }
        />
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">处理状态</label>
              <Select value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value as any })}>
                <option value="all">全部</option>
                <option value="pending">待处理</option>
                <option value="processing">处理中</option>
                <option value="resolved">已解决</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">严重程度</label>
              <Select value={filter.severity} onChange={(e) => setFilter({ ...filter, severity: e.target.value as any })}>
                <option value="all">全部</option>
                <option value="high">紧急</option>
                <option value="medium">关注</option>
                <option value="low">提示</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">异常类型</label>
              <Select value={filter.type} onChange={(e) => setFilter({ ...filter, type: e.target.value as any })}>
                <option value="all">全部</option>
                <option value="blood_pressure">血压异常</option>
                <option value="mood">情绪异常</option>
                <option value="medication">用药异常</option>
                <option value="health">健康提醒</option>
              </Select>
            </div>
          </div>
        </CardBody>
      </Card>

      {filtered.length > 0 ? (
        <div className="space-y-3.5">
          {filtered.map((a, idx) => {
            const elder = elders.find((e) => e.id === a.elderId);
            const TypeIcon = typeIcons[a.type] || Heart;
            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
              >
                <Card padded={false} hover>
                  <CardBody>
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex-1 flex items-start gap-4 min-w-0">
                        <div className={cn('w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center shadow-warm', a.severity === 'high' ? 'gradient-rose' : a.severity === 'medium' ? 'gradient-amber' : 'gradient-blue')}>
                          <TypeIcon className="w-7 h-7 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <Badge className={getAlertSeverityColor(a.severity)} variant="gray">
                              {getAlertSeverityLabel(a.severity)}
                            </Badge>
                            <Badge variant="info">{getAlertTypeLabel(a.type)}</Badge>
                            <Badge className={cn('border', getAlertStatusColor(a.status))} variant="gray">
                              {getAlertStatusLabel(a.status)}
                            </Badge>
                          </div>
                          <h3 className="text-base font-semibold leading-relaxed">{a.description}</h3>
                          <div className="mt-2.5 flex items-center gap-4 flex-wrap">
                            {elder && (
                              <Link to={`/elders/${elder.id}`} className="text-sm flex items-center gap-1.5 text-primary hover:underline font-medium">
                                <UserCircle2 className="w-4 h-4" />
                                {elder.name}（{elder.gender === 'male' ? '男' : '女'}·{elder.age}岁）
                                <ChevronRight className="w-3.5 h-3.5" />
                              </Link>
                            )}
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              检测于 {fmtDateCN(a.detectedDate)}
                            </span>
                            {a.handledBy && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Shield className="w-3.5 h-3.5" />
                                处理人：{a.handledBy}
                              </span>
                            )}
                          </div>
                          {a.handleNotes && (
                            <div className="mt-3 p-3 rounded-xl bg-muted/40 text-sm flex items-start gap-2">
                              <MessageSquare className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                              <p className="text-foreground/80">{a.handleNotes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        {a.status === 'pending' && (
                          <>
                            <Button variant="secondary" size="sm" onClick={() => setSelected(a)}>
                              开始处理
                            </Button>
                            <Button size="sm" onClick={() => handleProcess(a, 'resolved')}>
                              <CheckCircle className="w-4 h-4" />标记解决
                            </Button>
                          </>
                        )}
                        {a.status === 'processing' && (
                          <Button size="sm" onClick={() => setSelected(a)}>
                            <MessageSquare className="w-4 h-4" />继续跟进
                          </Button>
                        )}
                        {a.status === 'resolved' && (
                          <Button variant="ghost" size="sm" onClick={() => updateAlert(a.id, { status: 'pending', handleNotes: '' })}>
                            重新打开
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <Card padded>
          <EmptyState icon={<CheckCircle2 className="w-10 h-10" />} title="暂无异常记录" description="当前筛选条件下无数据" />
        </Card>
      )}

      <Modal
        open={!!selected}
        onClose={() => { setSelected(null); setNote(''); }}
        title={selected?.status === 'processing' ? '跟进异常处理' : '处理健康异常'}
        subtitle={selected?.description}
        footer={
          <>
            <Button variant="ghost" onClick={() => { setSelected(null); setNote(''); }}>取消</Button>
            <Button variant="secondary" onClick={() => selected && handleProcess(selected, 'processing')}>
              标记处理中
            </Button>
            <Button onClick={() => selected && handleProcess(selected, 'resolved')}>
              <CheckCircle className="w-4 h-4" />标记已解决
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-rose-50 to-amber-50 border border-rose-100">
              <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center text-white', selected.severity === 'high' ? 'gradient-rose' : selected.severity === 'medium' ? 'gradient-amber' : 'gradient-blue')}>
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <Badge className={getAlertSeverityColor(selected.severity)} variant="gray">{getAlertSeverityLabel(selected.severity)}</Badge>
                  <Badge variant="info">{getAlertTypeLabel(selected.type)}</Badge>
                </div>
                <p className="text-sm font-medium">{elders.find((e) => e.id === selected.elderId)?.name} 的异常提醒</p>
              </div>
            </div>
            <Field label="处理说明 / 跟进备注">
              <Textarea rows={4} placeholder="请填写处理措施、与家属沟通情况、老人当前状态等..." value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-muted/40">
                <p className="text-xs text-muted-foreground mb-1">建议处理流程</p>
                <p className="font-medium">1. 核实情况</p>
                <p className="font-medium">2. 联系家属沟通</p>
                <p className="font-medium">3. 安排就医/观察</p>
              </div>
              <div className="p-3 rounded-xl bg-muted/40">
                <p className="text-xs text-muted-foreground mb-1">紧急联系人</p>
                <p className="font-medium">{elders.find((e) => e.id === selected.elderId)?.emergencyContactName}</p>
                <p className="font-medium text-primary">{elders.find((e) => e.id === selected.elderId)?.emergencyContactPhone}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
