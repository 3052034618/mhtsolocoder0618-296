import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Filter, UserPlus, Users, ChevronDown } from 'lucide-react';
import { useAppStore } from '@/store';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { ElderCard } from '@/components/shared/ElderCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { motion } from 'framer-motion';

export function ElderList() {
  const { elders, currentUser } = useAppStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [diseaseFilter, setDiseaseFilter] = useState('all');

  const allDiseases = useMemo(() => {
    const set = new Set<string>();
    elders.forEach((e) => e.chronicDiseases.forEach((d) => set.add(d)));
    return Array.from(set);
  }, [elders]);

  const filtered = useMemo(() => {
    return elders.filter((e) => {
      const matchSearch = !search || e.name.includes(search) || e.phone.includes(search) || e.idCard.slice(-4).includes(search);
      const matchStatus = status === 'all' || e.status === status;
      const matchDisease = diseaseFilter === 'all' || e.chronicDiseases.includes(diseaseFilter);
      return matchSearch && matchStatus && matchDisease;
    });
  }, [elders, search, status, diseaseFilter]);

  const statCount = {
    total: elders.length,
    active: elders.filter((e) => e.status === 'active').length,
    withDisease: elders.filter((e) => e.chronicDiseases.length > 0).length,
    withMed: elders.filter((e) => e.medications.length > 0).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">老人档案管理</h1>
          <p className="text-sm text-muted-foreground mt-1">管理在托老人的基础信息、健康档案和用药情况</p>
        </div>
        {currentUser?.role === 'admin' && (
          <Link to="/elders/new">
            <Button size="lg">
              <UserPlus className="w-4.5 h-4.5" />
              新增老人档案
            </Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { l: '总人数', v: statCount.total, i: Users, c: 'gradient-amber' },
          { l: '在托中', v: statCount.active, i: UserPlus, c: 'gradient-green' },
          { l: '慢性病', v: statCount.withDisease, i: Filter, c: 'gradient-rose' },
          { l: '服药中', v: statCount.withMed, i: Plus, c: 'gradient-blue' },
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
              <div className={`absolute top-0 right-0 w-24 h-24 rounded-full opacity-15 blur-xl ${s.c}`} />
              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{s.l}</p>
                  <p className="text-3xl font-bold mt-1">{s.v}</p>
                </div>
                <div className={`w-11 h-11 rounded-xl ${s.c} text-white flex items-center justify-center`}>
                  <I className="w-5 h-5" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Card>
        <CardHeader icon={<Filter className="w-5 h-5 text-primary" />} title="筛选查询" subtitle="支持姓名/编号/手机号搜索">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="primary" size="sm">共 {filtered.length} 人</Badge>
            <Badge variant="gray" size="sm">激活筛选 {[status !== 'all', diseaseFilter !== 'all', !!search].filter(Boolean).length} 项</Badge>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
              <Input
                placeholder="搜索姓名/手机号/身份证后4位"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="md:col-span-3">
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">全部状态</option>
                <option value="active">在托</option>
                <option value="suspended">暂停</option>
                <option value="discharged">离托</option>
              </Select>
            </div>
            <div className="md:col-span-3">
              <Select value={diseaseFilter} onChange={(e) => setDiseaseFilter(e.target.value)}>
                <option value="all">全部慢性病</option>
                {allDiseases.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-1">
              <Button variant="secondary" className="w-full" onClick={() => { setSearch(''); setStatus('all'); setDiseaseFilter('all'); }}>
                重置
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4.5">
          {filtered.map((elder, idx) => (
            <motion.div
              key={elder.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
            >
              <ElderCard elder={elder} />
            </motion.div>
          ))}
        </div>
      ) : (
        <Card padded>
          <EmptyState
            icon={<Users className="w-10 h-10" />}
            title="没有找到匹配的老人"
            description="尝试调整筛选条件或搜索关键词"
            action={
              currentUser?.role === 'admin' ? (
                <Link to="/elders/new">
                  <Button>
                    <UserPlus className="w-4 h-4" />
                    新增老人档案
                  </Button>
                </Link>
              ) : undefined
            }
          />
        </Card>
      )}
    </div>
  );
}
