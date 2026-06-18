import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Receipt,
  Calendar,
  CreditCard,
  Wallet,
  CalendarDays,
  FileText,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Banknote,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { fmtDateCN } from '@/utils/date';
import { cn } from '@/lib/utils';

export function FamilyBills() {
  const navigate = useNavigate();
  const { currentUser, elders, bills, payBill } = useAppStore();
  const relatedElderIds = currentUser?.relatedElderIds || [];
  const relatedElder = elders.find((e) => relatedElderIds.includes(e.id) || e.familyUserId === currentUser?.id);
  const [filter, setFilter] = useState('all');

  const relatedBills = useMemo(() => {
    if (!relatedElder) return [];
    return bills
      .filter((b) => b.elderId === relatedElder.id)
      .filter((b) => filter === 'all' || b.status === filter)
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [bills, relatedElder, filter]);

  const unpaid = relatedBills.filter((b) => b.status !== 'paid');
  const unpaidAmount = unpaid.reduce((s, b) => s + b.totalAmount, 0);

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {unpaid.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl shadow-hover border border-border/50"
        >
          <div className="absolute inset-0 gradient-rose opacity-95" />
          <div className="relative p-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4" />
                  <p className="text-sm text-white/90">待支付账单</p>
                </div>
                <p className="text-4xl font-bold mt-1 tracking-tight">¥{unpaidAmount.toLocaleString()}</p>
                <p className="text-sm text-white/80 mt-1">{unpaid.length} 笔账单待处理</p>
              </div>
              <Wallet className="w-14 h-14 text-white/20" />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {unpaid.slice(0, 2).map((b) => (
                <Link key={b.id} to={`/bills/${b.id}`}>
                  <div className="p-3 rounded-xl bg-white/15 backdrop-blur-sm hover:bg-white/25 transition-colors">
                    <p className="text-xs text-white/80">{b.month.replace('-', '年')}月</p>
                    <p className="text-lg font-bold mt-0.5">¥{b.totalAmount.toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      <Card>
        <CardHeader
          icon={<Receipt className="w-5 h-5 text-primary" />}
          title="我的账单"
          subtitle={relatedElder ? `${relatedElder.name} 的照护费用明细` : ''}
          right={
            <div className="flex gap-1.5">
              {[
                { k: 'all', l: '全部' },
                { k: 'unpaid', l: '待支付' },
                { k: 'paid', l: '已支付' },
              ].map((s) => (
                <button
                  key={s.k}
                  onClick={() => setFilter(s.k)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                    filter === s.k ? 'bg-primary text-white shadow-warm' : 'bg-muted hover:bg-accent text-muted-foreground',
                  )}
                >{s.l}</button>
              ))}
            </div>
          }
        />
        <CardBody className="pt-0">
          {relatedBills.length > 0 ? (
            <div className="space-y-3">
              {relatedBills.map((b, idx) => (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                >
                  <div
                    onClick={() => navigate(`/bills/${b.id}`)}
                    className="card-hover p-4 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-card',
                          b.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : b.status === 'overdue' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600',
                        )}>
                          {b.status === 'paid' ? <CheckCircle2 className="w-6 h-6" /> : <CalendarDays className="w-6 h-6" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-base">{b.month.replace('-', '年')}月账单</h4>
                            <StatusBadge status={b.status as any} />
                          </div>
                          <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />到托 {b.attendanceDays} 天</span>
                            <span className="flex items-center gap-1"><Banknote className="w-3.5 h-3.5" />¥{b.dailyRate}/天</span>
                          </div>
                          {b.paymentDate && <p className="text-xs text-muted-foreground mt-1">支付于 {fmtDateCN(b.paymentDate)}{b.paymentMethod && ` · ${b.paymentMethod}`}</p>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[11px] text-muted-foreground">
                          {b.status === 'paid' ? '已支付' : '待支付'}
                        </p>
                        <p className="text-xl font-bold mt-0.5">¥{b.totalAmount.toLocaleString()}</p>
                        <p className="text-xs text-primary mt-1 flex items-center justify-end gap-1">
                          详情 <ChevronRight className="w-3.5 h-3.5" />
                        </p>
                      </div>
                    </div>

                    {b.status !== 'paid' && (
                      <div className="mt-4 pt-4 border-t border-border/50 flex justify-end gap-2">
                        <Button variant="outline" size="sm"><FileText className="w-4 h-4" />查看明细</Button>
                        <Button size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/bills/${b.id}`); }}>
                          <CreditCard className="w-4 h-4" />
                          立即支付
                        </Button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Receipt className="w-10 h-10" />} title="暂无账单" description="每月初将自动生成上月账单" />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
