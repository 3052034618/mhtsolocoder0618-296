import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Edit2,
  Phone,
  MapPin,
  Calendar,
  UserCircle2,
  Pill,
  AlertTriangle,
  Heart,
  HeartPulse,
  UtensilsCrossed,
  FileText,
  Shield,
  Trash2,
  Plus,
  UserCheck,
  X,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { fmtDateCN, todayStr } from '@/utils/date';
import { getElderTips } from '@/utils/tips';
import { cn } from '@/lib/utils';
import type { DietaryRestriction, Medication } from '@/types';
import { EmptyState } from '@/components/ui/EmptyState';
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input, Select, Field, Textarea } from '@/components/ui/Input';

export function ElderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { elders, personalTips, careRecords, checkins, alerts, updateElder, currentUser } = useAppStore();
  const [editMode, setEditMode] = useState<null | 'info' | 'meds' | 'diets'>(null);
  const [form, setForm] = useState<any>({});

  const elder = elders.find((e) => e.id === id);
  const today = todayStr();

  if (!elder) {
    return (
      <Card padded>
        <EmptyState icon={<UserCircle2 className="w-10 h-10" />} title="未找到该老人" description="可能已被删除或ID无效" />
      </Card>
    );
  }

  const tips = getElderTips(elder.id, personalTips).slice(0, 10);
  const elderRecords = careRecords.filter((r) => r.elderId === elder.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  const elderCheckins = checkins.filter((c) => c.elderId === elder.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);
  const elderAlerts = alerts.filter((a) => a.elderId === elder.id);
  const todayCheckin = elderCheckins.find((c) => c.date === today);

  const basicInfoTab = (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoRow icon={UserCircle2} label="姓名" value={elder.name} />
        <InfoRow icon={UserCircle2} label="性别/年龄" value={`${elder.gender === 'male' ? '男' : '女'} · ${elder.age}岁`} />
        <InfoRow icon={Phone} label="联系电话" value={elder.phone} />
        <InfoRow icon={Shield} label="身份证号" value={elder.idCard.replace(/(.{6})(.*)(.{4})/, '$1********$3')} />
        <InfoRow icon={Calendar} label="入托日期" value={fmtDateCN(elder.admissionDate)} />
        <InfoRow icon={Heart} label="当前状态" value={null}>
          <StatusBadge status={elder.status as any} />
        </InfoRow>
        <InfoRow icon={MapPin} label="居住地址" value={elder.address} full />
        <InfoRow icon={HeartPulse} label="整体健康状况" value={elder.healthStatus} full />
      </div>

      <div>
        <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <HeartPulse className="w-4 h-4 text-rose-500" />
          慢性病管理
        </h4>
        {elder.chronicDiseases.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {elder.chronicDiseases.map((d) => (
              <Badge key={d} variant="danger">{d}</Badge>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">无慢性病记录</p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Phone className="w-4 h-4 text-blue-500" />
            紧急联系人
          </h4>
        </div>
        <div className="card-base p-4 bg-blue-50/40 border-blue-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoRow icon={UserCheck} label="联系人姓名" value={elder.emergencyContactName} />
            <InfoRow icon={Phone} label="联系电话" value={elder.emergencyContactPhone} />
            <InfoRow icon={UserCircle2} label="与老人关系" value={elder.emergencyContactRelation} />
          </div>
        </div>
      </div>
    </div>
  );

  const medsTab = (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Pill className="w-4 h-4 text-blue-500" />
          用药清单（{elder.medications.length}种）
        </h4>
        {currentUser?.role === 'admin' && (
          <Button variant="secondary" size="sm" onClick={() => { setEditMode('meds'); setForm({ name: '', dosage: '', frequency: '', timeOfDay: 'morning' }); }}>
            <Plus className="w-3.5 h-3.5" />
            添加药物
          </Button>
        )}
      </div>
      {elder.medications.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {elder.medications.map((m, idx) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="card-hover p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{m.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{m.dosage} · {m.frequency}</p>
                    <Badge variant="info" size="sm" className="mt-2">
                      {({ morning: '早餐后', noon: '午餐后', evening: '晚餐后', night: '睡前' } as any)[m.timeOfDay]}
                    </Badge>
                  </div>
                </div>
                {currentUser?.role === 'admin' && (
                  <button
                    onClick={() => {
                      updateElder(elder.id, { medications: elder.medications.filter((x) => x.id !== m.id) });
                    }}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<Pill className="w-8 h-8" />} title="暂无用药记录" description="如有需要可添加老人的长期用药" />
      )}

      <MedicationModal
        open={editMode === 'meds'}
        onClose={() => setEditMode(null)}
        onSave={(med) => {
          updateElder(elder.id, { medications: [...elder.medications, { ...med, id: `m${Date.now()}`, elderId: elder.id }] });
          setEditMode(null);
        }}
        form={form}
        setForm={setForm}
      />
    </div>
  );

  const dietsTab = (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <UtensilsCrossed className="w-4 h-4 text-orange-500" />
          饮食禁忌（{elder.dietaryRestrictions.length}项）
        </h4>
        {currentUser?.role === 'admin' && (
          <Button variant="secondary" size="sm" onClick={() => { setEditMode('diets'); setForm({ food: '', type: 'medical', severity: 'mild' }); }}>
            <Plus className="w-3.5 h-3.5" />
            添加禁忌
          </Button>
        )}
      </div>
      {elder.dietaryRestrictions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {elder.dietaryRestrictions.map((d, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.04 }}
              className={cn(
                'card-base p-4 relative overflow-hidden',
                d.severity === 'severe' ? 'bg-rose-50/60 border-rose-200' : d.type === 'allergy' ? 'bg-purple-50/60 border-purple-200' : '',
              )}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge variant={d.severity === 'severe' ? 'danger' : d.type === 'allergy' ? 'warning' : 'gray'} size="sm">
                      {({ allergy: '过敏', dislike: '不喜欢', medical: '医嘱禁食' } as any)[d.type]}
                    </Badge>
                    {d.severity === 'severe' && (
                      <Badge variant="danger" size="sm"><AlertTriangle className="w-3 h-3" />严禁</Badge>
                    )}
                  </div>
                  <p className="text-lg font-semibold text-foreground">{d.food}</p>
                </div>
                {currentUser?.role === 'admin' && (
                  <button
                    onClick={() => {
                      updateElder(elder.id, { dietaryRestrictions: elder.dietaryRestrictions.filter((_, i) => i !== idx) });
                    }}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<UtensilsCrossed className="w-8 h-8" />} title="暂无饮食禁忌" description="请及时录入特殊饮食要求" />
      )}

      <DietModal
        open={editMode === 'diets'}
        onClose={() => setEditMode(null)}
        onSave={(d) => {
          updateElder(elder.id, { dietaryRestrictions: [...elder.dietaryRestrictions, d] });
          setEditMode(null);
        }}
        form={form}
        setForm={setForm}
      />
    </div>
  );

  const recordsTab = (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
        {elderCheckins.map((c, idx) => (
          <div key={idx} className="card-base p-3 text-center">
            <p className="text-[11px] text-muted-foreground">{c.date.slice(5)}</p>
            <StatusBadge status={c.status as any} />
            {c.checkinTime && <p className="text-[11px] text-muted-foreground mt-1">到{c.checkinTime}</p>}
          </div>
        ))}
      </div>

      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <FileText className="w-4 h-4 text-primary" />
        最近护理记录（{elderRecords.length}条）
      </h4>
      {elderRecords.length > 0 ? (
        <div className="space-y-3">
          {elderRecords.map((r, idx) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="card-base p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">{r.date}</span>
                  <Badge variant={({ happy: 'success', normal: 'info', sad: 'warning', irritable: 'danger' } as any)[r.mood]} size="sm">
                    {({ happy: '😊 开心', normal: '😐 正常', sad: '😢 低落', irritable: '😠 烦躁' } as any)[r.mood]}
                  </Badge>
                  <Badge variant={r.medicationTaken ? 'success' : 'warning'} size="sm">
                    {r.medicationTaken ? '💊 已服药' : '⚠️ 未服药'}
                  </Badge>
                </div>
                {r.bloodPressure && <span className="text-xs text-muted-foreground">血压 {r.bloodPressure} · 心率{r.heartRate}</span>}
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <MealTag label="早餐" level={r.mealBreakfast} />
                <MealTag label="午餐" level={r.mealLunch} />
                <MealTag label="晚餐" level={r.mealDinner} />
              </div>
              {r.activities.length > 0 && (
                <div className="mt-3 pt-3 border-t border-border/50">
                  <p className="text-xs text-muted-foreground mb-1.5">参与活动</p>
                  <div className="flex flex-wrap gap-1.5">
                    {r.activities.map((a) => (
                      <span key={a} className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">{a}</span>
                    ))}
                  </div>
                </div>
              )}
              {r.notes && <p className="mt-3 text-xs text-muted-foreground bg-muted/50 rounded-lg p-2.5">📝 {r.notes}</p>}
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<FileText className="w-8 h-8" />} title="暂无护理记录" />
      )}
    </div>
  );

  const tipsTab = (
    <div>
      <p className="text-sm text-muted-foreground mb-4">系统基于老人档案自动生成的护理注意事项，请护理人员每日查看</p>
      {tips.length > 0 ? (
        <div className="space-y-3">
          {tips.map((t, idx) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="card-base p-4"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Badge variant={t.priority === 'high' ? 'danger' : t.priority === 'medium' ? 'warning' : 'info'} size="sm">
                  {t.priority === 'high' ? '🔴 重点' : t.priority === 'medium' ? '🟡 关注' : '🟢 提示'}
                </Badge>
                <span className="text-[11px] text-muted-foreground">
                  {({ medication: '用药提醒', dietary: '饮食注意', health: '健康监测', activity: '活动安全', emotion: '心理关怀' } as any)[t.category]}
                </span>
              </div>
              <p className="text-sm text-foreground leading-relaxed">{t.content}</p>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={<AlertTriangle className="w-8 h-8" />} title="暂无特殊注意事项" description="老人健康状况良好" />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/elders">
          <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" />返回列表</Button>
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium">老人详情</span>
      </div>

      <Card className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-36 gradient-amber opacity-90" />
        <CardBody className="relative pt-8 pb-6">
          <div className="flex items-start gap-6 md:gap-8 flex-wrap">
            <div className="relative shrink-0">
              <img src={elder.photoUrl} alt={elder.name} className="w-28 h-28 rounded-2xl object-cover border-4 border-white shadow-warm" />
              <div className="absolute -bottom-2 -right-2">
                <StatusBadge status={elder.status as any} />
              </div>
            </div>
            <div className="flex-1 min-w-0 pt-6">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl font-bold text-white drop-shadow">{elder.name}</h1>
                    <span className="px-3 py-1 rounded-full bg-white/25 backdrop-blur-sm text-white text-sm font-medium">
                      {elder.gender === 'male' ? '👴' : '👵'} {elder.age}岁
                    </span>
                    {todayCheckin && (
                      <StatusBadge status={todayCheckin.status as any} />
                    )}
                  </div>
                  <p className="mt-2 text-white/90">{elder.healthStatus}</p>
                </div>
                <div className="flex gap-2">
                  {currentUser?.role === 'admin' && (
                    <Button variant="secondary" size="sm" onClick={() => navigate(`/care-records/new?elderId=${elder.id}`)}>
                      <FileText className="w-4 h-4" />录入护理
                    </Button>
                  )}
                  {currentUser?.role === 'admin' && (
                    <Button variant="outline" size="sm" className="bg-white/80">
                      <Edit2 className="w-4 h-4" />编辑档案
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-white/90 text-sm">
                <span className="flex items-center gap-1.5"><Phone className="w-4 h-4" />{elder.phone}</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{elder.address.slice(0, 20)}...</span>
                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />入托 {fmtDateCN(elder.admissionDate)}</span>
                <span className="flex items-center gap-1.5"><Pill className="w-4 h-4" />{elder.medications.length}种长期用药</span>
                {elderAlerts.length > 0 && (
                  <span className="flex items-center gap-1.5 text-red-100"><AlertTriangle className="w-4 h-4" />{elderAlerts.length}条健康提醒</span>
                )}
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card padded>
        <Tabs
          items={[
            { key: 'info', label: '基础信息', icon: <UserCircle2 className="w-4 h-4" />, content: basicInfoTab },
            { key: 'meds', label: `用药清单 (${elder.medications.length})`, icon: <Pill className="w-4 h-4" />, content: medsTab },
            { key: 'diets', label: `饮食禁忌 (${elder.dietaryRestrictions.length})`, icon: <UtensilsCrossed className="w-4 h-4" />, content: dietsTab },
            { key: 'records', label: '护理记录', icon: <FileText className="w-4 h-4" />, content: recordsTab },
            { key: 'tips', label: '个性化提示', icon: <AlertTriangle className="w-4 h-4" />, content: tipsTab },
          ]}
        />
      </Card>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, children, full }: any) {
  return (
    <div className={cn('flex items-start gap-2.5', full ? 'md:col-span-2' : '')}>
      <Icon className="w-4.5 h-4.5 text-primary/70 mt-0.5 shrink-0" />
      <div>
        <p className="text-[11px] text-muted-foreground mb-0.5">{label}</p>
        {value && <p className="text-sm font-medium text-foreground">{value}</p>}
        {children}
      </div>
    </div>
  );
}

function MealTag({ label, level }: { label: string; level: string }) {
  const cfg: any = {
    good: { c: 'bg-emerald-50 text-emerald-700 border-emerald-200', t: '😋 良好' },
    normal: { c: 'bg-blue-50 text-blue-700 border-blue-200', t: '🙂 一般' },
    poor: { c: 'bg-rose-50 text-rose-700 border-rose-200', t: '😕 较差' },
  };
  return (
    <div className={cn('rounded-xl border p-2.5 text-center', cfg[level].c)}>
      <p className="text-[11px] opacity-70 mb-0.5">{label}</p>
      <p className="font-semibold text-xs">{cfg[level].t}</p>
    </div>
  );
}

function MedicationModal({ open, onClose, onSave, form, setForm }: any) {
  return (
    <Modal open={open} onClose={onClose} title="添加用药记录" size="sm" footer={
      <>
        <Button variant="ghost" onClick={onClose}>取消</Button>
        <Button onClick={() => form.name && onSave(form)}>确认添加</Button>
      </>
    }>
      <div className="space-y-4">
        <Field label="药品名称" required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如：硝苯地平" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="剂量" required><Input value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} placeholder="如：10mg" /></Field>
          <Field label="频次" required><Input value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} placeholder="如：每日1次" /></Field>
        </div>
        <Field label="服用时间" required>
          <Select value={form.timeOfDay} onChange={(e) => setForm({ ...form, timeOfDay: e.target.value })}>
            <option value="morning">早餐后</option>
            <option value="noon">午餐后</option>
            <option value="evening">晚餐后</option>
            <option value="night">睡前</option>
          </Select>
        </Field>
      </div>
    </Modal>
  );
}

function DietModal({ open, onClose, onSave, form, setForm }: any) {
  return (
    <Modal open={open} onClose={onClose} title="添加饮食禁忌" size="sm" footer={
      <>
        <Button variant="ghost" onClick={onClose}>取消</Button>
        <Button onClick={() => form.food && onSave(form as DietaryRestriction)}>确认添加</Button>
      </>
    }>
      <div className="space-y-4">
        <Field label="食物名称" required><Input value={form.food} onChange={(e) => setForm({ ...form, food: e.target.value })} placeholder="如：海鲜、高盐食物" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="禁忌类型" required>
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="medical">医嘱禁食</option>
              <option value="allergy">过敏</option>
              <option value="dislike">不喜欢</option>
            </Select>
          </Field>
          <Field label="严重程度" required>
            <Select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
              <option value="mild">轻度</option>
              <option value="severe">严禁</option>
            </Select>
          </Field>
        </div>
      </div>
    </Modal>
  );
}
