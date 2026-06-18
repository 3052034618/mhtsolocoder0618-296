import { useState, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Receipt,
  Calendar,
  CreditCard,
  Search,
  ChevronRight,
  ChevronLeft,
  CalendarDays,
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  Wallet,
  FileText,
  Banknote,
  QrCode,
  Smartphone,
  Landmark,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select, Field } from '@/components/ui/Input';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { fmtDateCN, todayStr } from '@/utils/date';
import { cn } from '@/lib/utils';
import type { Bill } from '@/types';

export function BillList() {
  const { bills, elders } = useAppStore();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');

  const months = useMemo(() => {
    return [...new Set(bills.map((b) => b.month))].sort().reverse();
  }, [bills]);

  const filtered = useMemo(() => {
    return bills
      .filter((b) => {
        const elder = elders.find((e) => e.id === b.elderId);
        const matchStatus = statusFilter === 'all' || b.status === statusFilter;
        const matchMonth = monthFilter === 'all' || b.month === monthFilter;
        const matchSearch = !search || !elder || elder.name.includes(search) || elder.phone.includes(search);
        return matchStatus && matchMonth && matchSearch;
      })
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [bills, elders, statusFilter, monthFilter, search]);

  const summary = useMemo(() => {
    return {
      total: filtered.length,
      unpaid: filtered.filter((b) => b.status === 'unpaid').length,
      paid: filtered.filter((b) => b.status === 'paid').length,
      overdue: filtered.filter((b) => b.status === 'overdue').length,
      totalAmount: filtered.reduce((s, b) => s + b.totalAmount, 0),
      pendingAmount: filtered.filter((b) => b.status !== 'paid').reduce((s, b) => s + b.totalAmount, 0),
    };
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">账单管理</h1>
          <p className="text-sm text-muted-foreground mt-1">按月结算 · 按实际到托天数计算 · 支持在线支付</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { l: '账单总数', v: summary.total, i: Receipt, c: 'gradient-amber' },
          { l: '已支付', v: summary.paid, i: CheckCircle2, c: 'gradient-green' },
          { l: '待支付', v: summary.unpaid, i: Clock, c: 'gradient-blue' },
          { l: '已逾期', v: summary.overdue, i: AlertTriangle, c: 'gradient-rose' },
          { l: '待收金额', v: `¥${summary.pendingAmount.toLocaleString()}`, i: Wallet, c: 'gradient-purple' },
        ].map((s, idx) => {
          const I = s.i;
          return (
            <motion.div
              key={s.l}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="card-base p-4 relative overflow-hidden"
            >
              <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-15 blur-xl ${s.c}`} />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">{s.l}</p>
                  <div className={`w-9 h-9 rounded-xl ${s.c} text-white flex items-center justify-center`}>
                    <I className="w-5 h-5" />
                  </div>
                </div>
                <p className="mt-2 text-2xl font-bold">{s.v}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Card>
        <CardHeader icon={<CalendarDays className="w-5 h-5 text-primary" />} title="筛选查询">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="primary" size="sm">¥{summary.totalAmount.toLocaleString()} 总额</Badge>
            <Badge variant="success" size="sm">¥{filtered.filter((b) => b.status === 'paid').reduce((s, b) => s + b.totalAmount, 0).toLocaleString()} 已收</Badge>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
              <Input className="pl-10" placeholder="搜索老人姓名/手机号" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="md:col-span-3">
              <Select value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}>
                <option value="all">全部月份</option>
                {months.map((m) => <option key={m} value={m}>{m.replace('-', '年')}月</option>)}
              </Select>
            </div>
            <div className="md:col-span-3">
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">全部状态</option>
                <option value="unpaid">待支付</option>
                <option value="paid">已支付</option>
                <option value="overdue">已逾期</option>
              </Select>
            </div>
          </div>
        </CardBody>
      </Card>

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((b, idx) => {
            const elder = elders.find((e) => e.id === b.elderId);
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.02 }}
              >
                <Card hover padded={false} onClick={() => navigate(`/bills/${b.id}`)} className="cursor-pointer">
                  <CardBody>
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-4">
                        {elder && (
                          <img src={elder.photoUrl} alt={elder.name} className="w-14 h-14 rounded-xl object-cover border-2 border-white shadow-soft" />
                        )}
                        <div>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <h3 className="text-lg font-semibold">{elder?.name || '未知'}</h3>
                            <Badge variant="primary" size="sm"><Calendar className="w-3 h-3" />{b.month.replace('-', '年')}月</Badge>
                            <StatusBadge status={b.status as any} />
                          </div>
                          <div className="mt-2 flex items-center gap-5 flex-wrap text-sm text-muted-foreground">
                            <span className="flex items-center gap-1.5"><CalendarDays className="w-4 h-4" />到托 {b.attendanceDays} 天</span>
                            <span className="flex items-center gap-1.5"><Banknote className="w-4 h-4" />日费率 ¥{b.dailyRate}</span>
                            {b.paymentDate && <span>支付于 {fmtDateCN(b.paymentDate)}</span>}
                            {b.paymentMethod && <Badge variant="info" size="sm">{b.paymentMethod}</Badge>}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-muted-foreground">应付金额</p>
                        <p className="text-2xl font-bold text-foreground">¥{b.totalAmount.toLocaleString()}</p>
                        <p className="text-xs text-primary mt-1 flex items-center justify-end gap-1">
                          查看详情 <ChevronRight className="w-3.5 h-3.5" />
                        </p>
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
          <EmptyState icon={<Receipt className="w-10 h-10" />} title="暂无账单" description="账单将按月自动生成" />
        </Card>
      )}
    </div>
  );
}

export function BillDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { bills, elders, payBill } = useAppStore();
  const bill = bills.find((b) => b.id === id);
  const elder = bill ? elders.find((e) => e.id === bill.elderId) : undefined;
  const [payOpen, setPayOpen] = useState(false);
  const [payMethod, setPayMethod] = useState('wechat');
  const today = todayStr();

  if (!bill || !elder) {
    return (
      <Card padded>
        <EmptyState icon={<Receipt className="w-10 h-10" />} title="未找到账单" description="账单可能已被删除" action={<Link to="/bills"><Button>返回账单列表</Button></Link>} />
      </Card>
    );
  }

  const methods = [
    { key: 'wechat', label: '微信支付', icon: Smartphone, color: 'text-emerald-600 bg-emerald-50', desc: '推荐使用，即时到账' },
    { key: 'alipay', label: '支付宝', icon: QrCode, color: 'text-blue-600 bg-blue-50', desc: '支持花呗分期' },
    { key: 'bank', label: '银行转账', icon: Landmark, color: 'text-slate-600 bg-slate-50', desc: '对公账户，T+1到账' },
  ];

  const handlePay = () => {
    const method = methods.find((m) => m.key === payMethod);
    payBill(bill.id, method?.label || '在线支付');
    setPayOpen(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/bills"><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" />返回列表</Button></Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium">账单详情</span>
      </div>

      <Card className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-40 gradient-amber opacity-90" />
        <CardBody className="relative pt-8 pb-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-4 pt-2">
              <img src={elder.photoUrl} className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow-warm" />
              <div>
                <p className="text-white/80 text-sm">{bill.month.replace('-', '年')}月账单</p>
                <h1 className="text-2xl font-bold text-white drop-shadow mt-0.5">{elder.name}</h1>
                <p className="text-white/80 text-sm mt-1">账单编号：{bill.id.toUpperCase()}</p>
              </div>
            </div>
            <div className="text-right pt-2">
              <p className="text-white/80 text-sm">账单金额</p>
              <p className="text-4xl font-bold text-white drop-shadow mt-1 tracking-tight">¥{bill.totalAmount.toLocaleString()}</p>
              <div className="mt-2"><StatusBadge status={bill.status as any} /></div>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="到托天数" value={`${bill.attendanceDays} 天`} icon={CalendarDays} desc={`日费率 ¥${bill.dailyRate}`} />
        <StatCard label="基础费用" value={`¥${bill.subtotal.toLocaleString()}`} icon={Receipt} desc={`${bill.attendanceDays} × ¥${bill.dailyRate}`} />
        <StatCard label="活动/附加费" value={`¥${bill.activityFee.toLocaleString()}`} icon={FileText} desc={bill.items.filter((x) => x.type === 'activity').length + ' 项明细'} />
      </div>

      <Card>
        <CardHeader icon={<FileText className="w-5 h-5 text-primary" />} title="费用明细" subtitle={`共 ${bill.items.length || bill.attendanceDays} 条记录`} />
        <CardBody className="pt-0">
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-muted-foreground border-b border-border/60">
                  <th className="py-3 text-left font-medium">日期</th>
                  <th className="py-3 text-left font-medium">类型</th>
                  <th className="py-3 text-left font-medium">说明</th>
                  <th className="py-3 text-right font-medium">金额</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {bill.items.length > 0 ? bill.items.map((it, idx) => (
                  <tr key={idx} className="border-b border-border/30 last:border-0 hover:bg-muted/30">
                    <td className="py-3 text-muted-foreground">{it.date}</td>
                    <td className="py-3">
                      <Badge variant={it.type === 'attendance' ? 'primary' : it.type === 'activity' ? 'success' : 'info'} size="sm">
                        {it.type === 'attendance' ? '日间照护' : it.type === 'activity' ? '活动费用' : '其他'}
                      </Badge>
                    </td>
                    <td className="py-3 text-foreground/85">{it.description}</td>
                    <td className="py-3 text-right font-semibold">¥{it.amount.toLocaleString()}</td>
                  </tr>
                )) : Array.from({ length: bill.attendanceDays }).map((_, idx) => (
                  <tr key={idx} className="border-b border-border/30 last:border-0 hover:bg-muted/30">
                    <td className="py-3 text-muted-foreground">{bill.month}-{String(idx + 1).padStart(2, '0')}</td>
                    <td className="py-3"><Badge variant="primary" size="sm">日间照护</Badge></td>
                    <td className="py-3 text-foreground/85">日间照护服务（含餐食、活动、护理）</td>
                    <td className="py-3 text-right font-semibold">¥{bill.dailyRate.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="text-sm">
                  <td colSpan={3} className="py-3 text-right text-muted-foreground pr-4">小计：</td>
                  <td className="py-3 text-right font-semibold">¥{bill.subtotal.toLocaleString()}</td>
                </tr>
                {bill.activityFee > 0 && (
                  <tr className="text-sm">
                    <td colSpan={3} className="py-2 text-right text-muted-foreground pr-4">活动附加费：</td>
                    <td className="py-2 text-right font-semibold">¥{bill.activityFee.toLocaleString()}</td>
                  </tr>
                )}
                {bill.discount > 0 && (
                  <tr className="text-sm">
                    <td colSpan={3} className="py-2 text-right text-emerald-600 pr-4">优惠折扣：</td>
                    <td className="py-2 text-right font-semibold text-emerald-600">-¥{bill.discount.toLocaleString()}</td>
                  </tr>
                )}
                <tr className="border-t-2 border-primary/30">
                  <td colSpan={3} className="py-4 text-right text-base font-bold pr-4">应付总额：</td>
                  <td className="py-4 text-right text-2xl font-bold text-primary">¥{bill.totalAmount.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardBody>
      </Card>

      {bill.status === 'paid' ? (
        <Card padded className="bg-emerald-50/50 border-emerald-200">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl gradient-green flex items-center justify-center shadow-card">
              <CheckCircle2 className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-emerald-800">✓ 账单已支付</h3>
              <p className="text-sm text-emerald-700/80 mt-1">
                {bill.paymentDate && `支付时间：${fmtDateCN(bill.paymentDate)}`}
                {bill.paymentMethod && ` · 支付方式：${bill.paymentMethod}`}
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <div className="flex gap-3 justify-end">
          <Button variant="outline" size="lg"><FileText className="w-4 h-4" />下载发票</Button>
          <Button size="lg" onClick={() => setPayOpen(true)}>
            <CreditCard className="w-4 h-4" />立即支付 ¥{bill.totalAmount.toLocaleString()}
          </Button>
        </div>
      )}

      <AnimatePresence>
        {payOpen && (
          <Modal
            open={payOpen}
            onClose={() => setPayOpen(false)}
            title="在线支付"
            size="md"
            footer={
              <>
                <Button variant="ghost" onClick={() => setPayOpen(false)}>取消支付</Button>
                <Button size="lg" onClick={handlePay}>
                  <CreditCard className="w-4 h-4" />
                  确认支付 ¥{bill.totalAmount.toLocaleString()}
                </Button>
              </>
            }
          >
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-gradient-to-br from-primary/10 via-warning/5 to-primary/10 border border-primary/20 text-center">
                <p className="text-sm text-muted-foreground">应付金额</p>
                <p className="text-4xl font-bold text-primary mt-1 tracking-tight">¥{bill.totalAmount.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground mt-2">账单 {bill.id.toUpperCase()}</p>
              </div>

              <div>
                <label className="label-base">请选择支付方式</label>
                <div className="space-y-2.5">
                  {methods.map((m) => {
                    const I = m.icon;
                    const checked = payMethod === m.key;
                    return (
                      <button
                        key={m.key}
                        onClick={() => setPayMethod(m.key)}
                        className={cn(
                          'w-full p-4 rounded-xl border-2 text-left flex items-center gap-4 transition-all',
                          checked ? 'border-primary bg-primary/5 shadow-warm' : 'border-border hover:border-primary/40',
                        )}
                      >
                        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', m.color)}>
                          <I className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold">{m.label}</p>
                          <p className="text-xs text-muted-foreground">{m.desc}</p>
                        </div>
                        <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all', checked ? 'border-primary bg-primary' : 'border-border')}>
                          {checked && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-muted/40 text-xs text-muted-foreground leading-relaxed">
                <p className="font-medium text-foreground mb-1">📋 支付说明</p>
                支付成功后将自动更新账单状态并生成电子凭证，家属端可实时查看支付结果。如有疑问请联系财务人员。
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ label, value, desc, icon: Icon }: any) {
  return (
    <Card padded={false}>
      <CardBody>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-xl font-bold mt-1.5">{value}</p>
            {desc && <p className="text-xs text-muted-foreground mt-1">{desc}</p>}
          </div>
          <div className="w-10 h-10 rounded-xl bg-accent text-accent-foreground flex items-center justify-center">
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
