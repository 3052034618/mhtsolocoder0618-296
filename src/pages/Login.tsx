import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Heart, UserCheck, ArrowRight, Home, Sparkles } from 'lucide-react';
import { useAppStore } from '@/store';
import { Button } from '@/components/ui/Button';
import { Input, Field } from '@/components/ui/Input';
import type { UserRole } from '@/types';
import { cn } from '@/lib/utils';

const roles: { key: UserRole; title: string; desc: string; icon: typeof Shield; color: string }[] = [
  {
    key: 'admin',
    title: '管理员',
    desc: '全系统管理、老人档案、账单',
    icon: Shield,
    color: 'from-violet-500 to-purple-600',
  },
  {
    key: 'nurse',
    title: '护理人员',
    desc: '签到管理、护理记录录入',
    icon: Heart,
    color: 'from-rose-500 to-pink-600',
  },
  {
    key: 'family',
    title: '家属端',
    desc: '签到状态、护理记录、账单支付',
    icon: UserCheck,
    color: 'from-blue-500 to-sky-600',
  },
];

export function Login() {
  const [step, setStep] = useState<'role' | 'phone'>('role');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [phone, setPhone] = useState('');
  const login = useAppStore((s) => s.login);
  const navigate = useNavigate();

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    if (role !== 'family') {
      login(role);
      navigate('/');
    } else {
      setStep('phone');
    }
  };

  const handleFamilyLogin = () => {
    if (!phone) return;
    const cleaned = phone.replace(/\s/g, '');
    login('family', cleaned);
    navigate('/family');
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center p-4">
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full gradient-amber opacity-20 blur-3xl" />
      <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full gradient-rose opacity-20 blur-3xl" />
      <div className="absolute -bottom-40 left-1/3 w-80 h-80 rounded-full gradient-green opacity-15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative w-full max-w-5xl"
      >
        <div className="grid lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden shadow-2xl border border-white/40 bg-white/70 backdrop-blur-xl">
          <div className="relative p-10 lg:p-12 bg-gradient-to-br from-primary via-primary-light to-warning/80 text-white hidden lg:flex flex-col justify-between overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-10 right-10 w-40 h-40 rounded-full border-4" />
              <div className="absolute bottom-20 left-10 w-56 h-56 rounded-full border-4" />
              <div className="absolute top-1/2 right-0 w-24 h-24 rounded-full bg-white" />
            </div>
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-sm mb-8">
                <Sparkles className="w-4 h-4" />
                智慧养老 · 贴心守护
              </div>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Home className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">颐养天年</h1>
                  <p className="text-white/80 text-sm">日间照护中心管理系统</p>
                </div>
              </div>
              <h2 className="text-4xl font-bold leading-tight mb-5">
                用心守护<br />每一位长辈的幸福时光
              </h2>
              <p className="text-white/85 text-lg leading-relaxed max-w-sm">
                数字化管理让照护更高效，让家属更放心，让老人更安心
              </p>
            </div>
            <div className="relative grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-white/25">
              {[
                { n: '6', l: '在托老人' },
                { n: '120+', l: '服务天数' },
                { n: '98%', l: '家属好评' },
              ].map((s) => (
                <div key={s.l}>
                  <p className="text-3xl font-bold">{s.n}</p>
                  <p className="text-sm text-white/80 mt-1">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-8 lg:p-12">
            <div className="lg:hidden mb-8 flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl gradient-amber flex items-center justify-center shadow-warm">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">颐养天年</h1>
                <p className="text-xs text-muted-foreground">日间照护中心</p>
              </div>
            </div>

            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {step === 'role' ? (
                <>
                  <h2 className="text-2xl font-bold text-foreground mb-2">选择登录身份</h2>
                  <p className="text-muted-foreground mb-8">请选择您在系统中的角色</p>

                  <div className="space-y-4">
                    {roles.map((r, idx) => {
                      const I = r.icon;
                      return (
                        <motion.button
                          key={r.key}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 + idx * 0.1 }}
                          whileHover={{ y: -2 }}
                          onClick={() => handleSelectRole(r.key)}
                          className={cn(
                            'w-full group relative overflow-hidden p-5 rounded-2xl border-2 border-border/60',
                            'bg-card hover:border-primary/50 hover:shadow-hover transition-all duration-300 text-left flex items-center gap-5',
                          )}
                        >
                          <div className={cn('w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform', r.color)}>
                            <I className="w-7 h-7" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-foreground">{r.title}</h3>
                            <p className="text-sm text-muted-foreground mt-0.5">{r.desc}</p>
                          </div>
                          <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="mt-8 pt-6 border-t border-border/50 text-center">
                    <p className="text-xs text-muted-foreground">
                      登录即表示您同意 <span className="text-primary font-medium">服务条款</span> 和 <span className="text-primary font-medium">隐私政策</span>
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setStep('role')}
                    className="text-sm text-muted-foreground hover:text-primary mb-6 flex items-center gap-1 transition-colors"
                  >
                    ← 返回选择身份
                  </button>

                  <h2 className="text-2xl font-bold text-foreground mb-2">家属登录</h2>
                  <p className="text-muted-foreground mb-8">请输入您的手机号以绑定的家人信息</p>

                  <div className="space-y-5">
                    <Field label="手机号" required>
                      <Input
                        type="tel"
                        placeholder="请输入手机号"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        inputMode="tel"
                        maxLength={11}
                      />
                    </Field>

                    <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 text-sm text-blue-700">
                      <p className="font-medium mb-1">💡 演示账号</p>
                      <p className="text-xs opacity-80">
                        输入以下手机号可体验绑定老人：<br />
                        13900139001（王桂芳家属）、13900139002（刘建国家属）
                      </p>
                    </div>

                    <Button size="lg" className="w-full" onClick={handleFamilyLogin} disabled={!phone}>
                      登录家属端
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
