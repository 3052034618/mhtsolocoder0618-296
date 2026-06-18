import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, UserPlus, Save, X } from 'lucide-react';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Field, Select, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useAppStore } from '@/store';
import { todayStr } from '@/utils/date';

const DISEASE_OPTIONS = ['高血压', '糖尿病', '2型糖尿病', '冠心病', '高血脂', '骨关节炎', '慢性支气管炎', '阿尔茨海默症早期', '脑梗塞后遗症'];

export function ElderForm() {
  const navigate = useNavigate();
  const { addElder } = useAppStore();
  const today = todayStr();

  const [form, setForm] = useState({
    name: '',
    gender: 'male',
    age: 75,
    idCard: '',
    phone: '',
    address: '',
    healthStatus: '',
    chronicDiseases: [] as string[],
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '子女',
    admissionDate: today,
    status: 'active' as const,
  });

  const set = (k: string, v: any) => setForm({ ...form, [k]: v });

  const toggleDisease = (d: string) => {
    setForm({
      ...form,
      chronicDiseases: form.chronicDiseases.includes(d)
        ? form.chronicDiseases.filter((x) => x !== d)
        : [...form.chronicDiseases, d],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.idCard) return;
    addElder({
      ...form,
      gender: form.gender as 'male' | 'female',
      photoUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elderly%20${form.gender === 'male' ? 'chinese%20man' : 'chinese%20woman'}%20portrait%20warm%20smile%20headshot%20photo&image_size=square`,
      dietaryRestrictions: [],
      medications: [],
      age: Number(form.age),
    });
    navigate('/elders');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/elders">
          <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" />返回列表</Button>
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium">新增老人档案</span>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader
            icon={<UserPlus className="w-5 h-5 text-primary" />}
            title="建立新老人档案"
            subtitle="请准确填写老人基础信息、健康状况和紧急联系人"
            right={
              <div className="flex gap-2">
                <Link to="/elders">
                  <Button type="button" variant="ghost" size="sm"><X className="w-4 h-4" />取消</Button>
                </Link>
                <Button type="submit" size="sm" disabled={!form.name || !form.phone}>
                  <Save className="w-4 h-4" />保存档案
                </Button>
              </div>
            }
          />
          <CardBody className="space-y-8">
            <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full gradient-amber" />
                基础信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="姓名" required><Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="请输入姓名" /></Field>
                <Field label="性别" required>
                  <Select value={form.gender} onChange={(e) => set('gender', e.target.value)}>
                    <option value="male">男</option>
                    <option value="female">女</option>
                  </Select>
                </Field>
                <Field label="年龄" required><Input type="number" min={50} max={120} value={form.age} onChange={(e) => set('age', e.target.value)} /></Field>
                <Field label="身份证号" required><Input value={form.idCard} onChange={(e) => set('idCard', e.target.value)} maxLength={18} placeholder="18位身份证号" /></Field>
                <Field label="联系电话" required><Input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="11位手机号" maxLength={11} /></Field>
                <Field label="入托日期"><Input type="date" value={form.admissionDate} onChange={(e) => set('admissionDate', e.target.value)} /></Field>
                <Field label="居住地址" className="md:col-span-3"><Input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="详细地址" /></Field>
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full gradient-rose" />
                健康状况
              </h3>
              <div className="space-y-4">
                <Field label="整体健康描述"><Textarea value={form.healthStatus} onChange={(e) => set('healthStatus', e.target.value)} rows={3} placeholder="请描述老人的整体健康状况、行动能力、精神状态等" /></Field>
                <div>
                  <label className="label-base">慢性病记录</label>
                  <div className="flex flex-wrap gap-2">
                    {DISEASE_OPTIONS.map((d) => {
                      const selected = form.chronicDiseases.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleDisease(d)}
                          className={`px-3.5 py-1.5 rounded-full text-sm border-2 transition-all ${selected
                            ? 'bg-rose-50 border-rose-300 text-rose-700'
                            : 'bg-card border-border text-muted-foreground hover:border-primary/50'
                            }`}
                        >
                          {selected && '✓ '}{d}
                        </button>
                      );
                    })}
                  </div>
                  {form.chronicDiseases.length > 0 && (
                    <div className="mt-3 flex gap-2 flex-wrap">
                      {form.chronicDiseases.map((d) => (
                        <Badge key={d} variant="danger">{d}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                <span className="w-1 h-5 rounded-full gradient-blue" />
                紧急联系人
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="联系人姓名" required><Input value={form.emergencyContactName} onChange={(e) => set('emergencyContactName', e.target.value)} placeholder="请输入姓名" /></Field>
                <Field label="联系电话" required><Input type="tel" value={form.emergencyContactPhone} onChange={(e) => set('emergencyContactPhone', e.target.value)} maxLength={11} /></Field>
                <Field label="与老人关系">
                  <Select value={form.emergencyContactRelation} onChange={(e) => set('emergencyContactRelation', e.target.value)}>
                    <option>子女</option><option>配偶</option><option>兄弟姐妹</option>
                    <option>孙子女</option><option>其他亲属</option><option>朋友</option>
                  </Select>
                </Field>
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="p-5 rounded-2xl bg-blue-50/50 border border-blue-100">
              <p className="text-sm text-blue-700">
                💡 <strong>提示</strong>：保存档案后，可在详情页中继续添加老人的「用药清单」、「饮食禁忌」和「照片」，系统将根据信息自动生成个性化护理提示。
              </p>
            </motion.section>
          </CardBody>
        </Card>
      </form>
    </div>
  );
}
