import { format, subDays } from 'date-fns';
import type { User, Elder, Checkin, CareRecord, HealthAlert, Activity, Bill } from '@/types';

export const mockUsers: User[] = [
  {
    id: 'u001',
    name: '王主任',
    role: 'admin',
    phone: '13800138001',
    avatar: '',
  },
  {
    id: 'u002',
    name: '李护工',
    role: 'nurse',
    phone: '13800138002',
    avatar: '',
  },
  {
    id: 'u003',
    name: '张护工',
    role: 'nurse',
    phone: '13800138003',
    avatar: '',
  },
  {
    id: 'u004',
    name: '陈女士',
    role: 'family',
    phone: '13900139001',
    avatar: '',
    relatedElderIds: ['e001'],
  },
  {
    id: 'u005',
    name: '刘先生',
    role: 'family',
    phone: '13900139002',
    avatar: '',
    relatedElderIds: ['e002'],
  },
  {
    id: 'u006',
    name: '赵女士',
    role: 'family',
    phone: '13900139003',
    avatar: '',
    relatedElderIds: ['e003'],
  },
];

const today = new Date();
const formatDate = (d: Date) => format(d, 'yyyy-MM-dd');

export const mockElders: Elder[] = [
  {
    id: 'e001',
    name: '王桂芳',
    gender: 'female',
    age: 78,
    idCard: '310101194605123456',
    phone: '13611112222',
    address: '上海市静安区南京西路1288号',
    photoUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elderly%20chinese%20woman%20portrait%20warm%20smile%20headshot%20studio%20photo&image_size=square',
    admissionDate: '2024-03-15',
    healthStatus: '有高血压病史，轻度糖尿病，行动自如',
    chronicDiseases: ['高血压', '2型糖尿病'],
    dietaryRestrictions: [
      { type: 'medical', food: '高盐食物', severity: 'severe' },
      { type: 'medical', food: '甜食', severity: 'severe' },
      { type: 'allergy', food: '海鲜', severity: 'mild' },
    ],
    medications: [
      { id: 'm001', elderId: 'e001', name: '硝苯地平', dosage: '10mg', frequency: '每日1次', timeOfDay: 'morning' },
      { id: 'm002', elderId: 'e001', name: '二甲双胍', dosage: '500mg', frequency: '每日2次', timeOfDay: 'evening' },
    ],
    emergencyContactName: '陈女士',
    emergencyContactPhone: '13900139001',
    emergencyContactRelation: '女儿',
    familyUserId: 'u004',
    status: 'active',
  },
  {
    id: 'e002',
    name: '刘建国',
    gender: 'male',
    age: 82,
    idCard: '310101194208156789',
    phone: '13633334444',
    address: '上海市徐汇区衡山路888号',
    photoUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elderly%20chinese%20man%20portrait%20kind%20smile%20headshot%20studio%20photo&image_size=square',
    admissionDate: '2024-01-20',
    healthStatus: '冠心病支架术后，需按时服药，记忆力略有下降',
    chronicDiseases: ['冠心病', '高血脂'],
    dietaryRestrictions: [
      { type: 'medical', food: '油腻食物', severity: 'severe' },
      { type: 'dislike', food: '辛辣', severity: 'mild' },
    ],
    medications: [
      { id: 'm003', elderId: 'e002', name: '阿司匹林', dosage: '100mg', frequency: '每日1次', timeOfDay: 'morning' },
      { id: 'm004', elderId: 'e002', name: '阿托伐他汀', dosage: '20mg', frequency: '每日1次', timeOfDay: 'night' },
      { id: 'm005', elderId: 'e002', name: '美托洛尔', dosage: '25mg', frequency: '每日2次', timeOfDay: 'morning' },
    ],
    emergencyContactName: '刘先生',
    emergencyContactPhone: '13900139002',
    emergencyContactRelation: '儿子',
    familyUserId: 'u005',
    status: 'active',
  },
  {
    id: 'e003',
    name: '赵丽华',
    gender: 'female',
    age: 72,
    idCard: '310101195203203456',
    phone: '13655556666',
    address: '上海市长宁区延安西路2000号',
    photoUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elderly%20chinese%20woman%20portrait%20gentle%20smile%20silver%20hair%20headshot%20photo&image_size=square',
    admissionDate: '2024-05-01',
    healthStatus: '轻度骨关节炎，腰腿痛，精神状态良好',
    chronicDiseases: ['骨关节炎'],
    dietaryRestrictions: [
      { type: 'dislike', food: '豆制品', severity: 'mild' },
    ],
    medications: [
      { id: 'm006', elderId: 'e003', name: '氨基葡萄糖', dosage: '750mg', frequency: '每日2次', timeOfDay: 'noon' },
    ],
    emergencyContactName: '赵女士',
    emergencyContactPhone: '13900139003',
    emergencyContactRelation: '女儿',
    familyUserId: 'u006',
    status: 'active',
  },
  {
    id: 'e004',
    name: '孙德明',
    gender: 'male',
    age: 75,
    idCard: '310101194911057890',
    phone: '13677778888',
    address: '上海市浦东新区陆家嘴环路1000号',
    photoUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elderly%20chinese%20man%20portrait%20friendly%20smile%20glasses%20headshot%20photo&image_size=square',
    admissionDate: '2023-11-10',
    healthStatus: '高血压、早期阿尔茨海默症，需密切关注情绪变化',
    chronicDiseases: ['高血压', '阿尔茨海默症早期'],
    dietaryRestrictions: [
      { type: 'medical', food: '高盐', severity: 'severe' },
      { type: 'allergy', food: '花生', severity: 'severe' },
    ],
    medications: [
      { id: 'm007', elderId: 'e004', name: '缬沙坦', dosage: '80mg', frequency: '每日1次', timeOfDay: 'morning' },
      { id: 'm008', elderId: 'e004', name: '多奈哌齐', dosage: '5mg', frequency: '每日1次', timeOfDay: 'evening' },
    ],
    emergencyContactName: '孙先生',
    emergencyContactPhone: '13900139004',
    emergencyContactRelation: '儿子',
    status: 'active',
  },
  {
    id: 'e005',
    name: '周美兰',
    gender: 'female',
    age: 80,
    idCard: '310101194407189012',
    phone: '13699990000',
    address: '上海市黄浦区人民大道200号',
    photoUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elderly%20asian%20woman%20portrait%20elegant%20warm%20smile%20grandmother%20headshot%20photo&image_size=square',
    admissionDate: '2024-02-14',
    healthStatus: '体健，性格开朗，喜欢参与活动',
    chronicDiseases: [],
    dietaryRestrictions: [
      { type: 'dislike', food: '香菜', severity: 'mild' },
    ],
    medications: [],
    emergencyContactName: '周女士',
    emergencyContactPhone: '13900139005',
    emergencyContactRelation: '女儿',
    status: 'active',
  },
  {
    id: 'e006',
    name: '吴永昌',
    gender: 'male',
    age: 79,
    idCard: '310101194512234567',
    phone: '13612123434',
    address: '上海市虹口区四川北路1688号',
    photoUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elderly%20asian%20man%20portrait%20dignified%20warm%20smile%20retired%20teacher%20headshot&image_size=square',
    admissionDate: '2024-04-01',
    healthStatus: '有慢性支气管炎病史，冬季注意保暖',
    chronicDiseases: ['慢性支气管炎'],
    dietaryRestrictions: [
      { type: 'medical', food: '生冷食物', severity: 'severe' },
    ],
    medications: [
      { id: 'm009', elderId: 'e006', name: '氨溴索', dosage: '30mg', frequency: '每日3次', timeOfDay: 'morning' },
    ],
    emergencyContactName: '吴先生',
    emergencyContactPhone: '13900139006',
    emergencyContactRelation: '儿子',
    status: 'active',
  },
];

export const mockCheckins: Checkin[] = (() => {
  const records: Checkin[] = [];
  const elders = mockElders;
  for (let i = 0; i < 30; i++) {
    const date = formatDate(subDays(today, i));
    elders.forEach((elder, idx) => {
      if (i === 0 && idx < 5) {
        records.push({
          id: `c-${date}-${elder.id}`,
          elderId: elder.id,
          date,
          checkinTime: `0${8 + (idx % 2)}:${(15 + idx * 7) % 60}`,
          checkoutTime: idx < 3 ? `1${7}:${(20 + idx * 5) % 60}` : undefined,
          status: idx === 4 ? 'leave' : 'present',
          verifiedBy: 'u002',
        });
      } else if (i > 0) {
        const rand = Math.random();
        const status = rand > 0.9 ? 'absent' : rand > 0.85 ? 'leave' : 'present';
        if (status === 'present') {
          records.push({
            id: `c-${date}-${elder.id}`,
            elderId: elder.id,
            date,
            checkinTime: `08:${String(10 + Math.floor(Math.random() * 40)).padStart(2, '0')}`,
            checkoutTime: `17:${String(10 + Math.floor(Math.random() * 40)).padStart(2, '0')}`,
            status: 'present',
            verifiedBy: Math.random() > 0.5 ? 'u002' : 'u003',
          });
        } else if (status === 'leave') {
          records.push({
            id: `c-${date}-${elder.id}`,
            elderId: elder.id,
            date,
            status: 'leave',
            verifiedBy: 'u001',
            note: '家中有事请假',
          });
        } else {
          records.push({
            id: `c-${date}-${elder.id}`,
            elderId: elder.id,
            date,
            status: 'absent',
            verifiedBy: 'u002',
          });
        }
      }
    });
  }
  return records;
})();

const mealLevels: ('good' | 'normal' | 'poor')[] = ['good', 'good', 'good', 'normal', 'normal', 'poor'];
const moodLevels: ('happy' | 'normal' | 'sad' | 'irritable')[] = ['happy', 'happy', 'happy', 'normal', 'normal', 'sad', 'irritable'];
const activityPool = ['手工操', '棋牌游戏', '书法课', '太极拳', '唱歌', '园艺', '读报', '手工制作'];

export const mockCareRecords: CareRecord[] = (() => {
  const records: CareRecord[] = [];
  const elders = ['e001', 'e002', 'e003', 'e004', 'e005', 'e006'];
  for (let i = 0; i < 14; i++) {
    const date = formatDate(subDays(today, i));
    elders.forEach((eid) => {
      const checkin = mockCheckins.find((c) => c.date === date && c.elderId === eid);
      if (checkin && checkin.status === 'present') {
        records.push({
          id: `cr-${date}-${eid}`,
          elderId: eid,
          date,
          mealBreakfast: mealLevels[Math.floor(Math.random() * 6)],
          mealLunch: mealLevels[Math.floor(Math.random() * 6)],
          mealDinner: mealLevels[Math.floor(Math.random() * 6)],
          medicationTaken: Math.random() > 0.15,
          mood: moodLevels[Math.floor(Math.random() * 7)],
          bloodPressure: `${110 + Math.floor(Math.random() * 50)}/${70 + Math.floor(Math.random() * 25)}`,
          heartRate: 68 + Math.floor(Math.random() * 25),
          activities: activityPool.slice(0, 2 + Math.floor(Math.random() * 3)),
          notes: Math.random() > 0.7 ? '今日状态良好，积极参与活动' : '',
          recordedBy: Math.random() > 0.5 ? 'u002' : 'u003',
          recordedAt: `${date} 1${8}:00:00`,
        });
      }
    });
  }
  return records;
})();

export const mockAlerts: HealthAlert[] = [
  {
    id: 'a001',
    elderId: 'e001',
    type: 'blood_pressure',
    severity: 'medium',
    description: '连续3天血压偏高，最高156/95mmHg，建议关注并复查',
    detectedDate: formatDate(today),
    status: 'pending',
  },
  {
    id: 'a002',
    elderId: 'e004',
    type: 'mood',
    severity: 'high',
    description: '连续4天情绪低落/烦躁，需关注心理状态，建议家属多陪伴',
    detectedDate: formatDate(today),
    status: 'processing',
    handledBy: 'u001',
  },
  {
    id: 'a003',
    elderId: 'e002',
    type: 'medication',
    severity: 'medium',
    description: '昨日未按时服用美托洛尔，请确认情况',
    detectedDate: formatDate(subDays(today, 1)),
    status: 'pending',
  },
  {
    id: 'a004',
    elderId: 'e006',
    type: 'health',
    severity: 'low',
    description: '近期有轻微咳嗽症状，建议多喝温水注意保暖',
    detectedDate: formatDate(subDays(today, 2)),
    status: 'resolved',
    handledBy: 'u002',
    handledAt: formatDate(subDays(today, 1)),
    handleNotes: '已增加饮水，症状缓解',
  },
];

export const mockActivities: Activity[] = (() => {
  const list: Activity[] = [];
  const template = [
    { name: '晨间手工操', category: 'exercise' as const, startTime: '08:30', endTime: '09:10', location: '多功能厅' },
    { name: '书法兴趣班', category: 'education' as const, startTime: '09:30', endTime: '10:30', location: '书法室' },
    { name: '棋牌娱乐', category: 'game' as const, startTime: '10:40', endTime: '11:30', location: '棋牌室' },
    { name: '太极拳', category: 'exercise' as const, startTime: '14:00', endTime: '15:00', location: '室外花园（雨天改多功能厅）' },
    { name: '合唱团排练', category: 'social' as const, startTime: '15:10', endTime: '16:10', location: '音乐室' },
    { name: '手工制作', category: 'therapy' as const, startTime: '16:20', endTime: '17:00', location: '手工室' },
  ];
  for (let i = 0; i < 7; i++) {
    const date = formatDate(subDays(today, -i));
    template.forEach((t, idx) => {
      if (i === 0 || idx % 2 === 0) {
        list.push({
          id: `act-${date}-${idx}`,
          name: t.name,
          date,
          startTime: t.startTime,
          endTime: t.endTime,
          location: t.location,
          description: `${t.name}活动，请老人积极参与，家属可陪同观看`,
          category: t.category,
          participantIds: i === 0 ? [] : ['e001', 'e002', 'e003', 'e004', 'e005', 'e006'].filter(() => Math.random() > 0.2),
          notifyFamily: true,
        });
      }
    });
  }
  return list;
})();

export const mockBills: Bill[] = (() => {
  const list: Bill[] = [];
  const elders = mockElders.slice(0, 4);
  const lastMonth = format(subDays(new Date(today.getFullYear(), today.getMonth(), 1), 1), 'yyyy-MM');
  const thisMonth = format(today, 'yyyy-MM');
  elders.forEach((elder, i) => {
    const days = 18 + Math.floor(Math.random() * 6);
    const items = [];
    for (let d = 0; d < days; d++) {
      items.push({
        date: `${lastMonth}-${String(d + 1).padStart(2, '0')}`,
        type: 'attendance' as const,
        description: '日间照护服务',
        amount: 180,
      });
    }
    if (i % 2 === 0) {
      items.push({ date: lastMonth, type: 'activity', description: '书法课材料费', amount: 120 });
    }
    const subtotal = days * 180;
    const activityFee = items.filter((x) => x.type === 'activity').reduce((s, x) => s + x.amount, 0);
    list.push({
      id: `b-${lastMonth}-${elder.id}`,
      elderId: elder.id,
      month: lastMonth,
      attendanceDays: days,
      dailyRate: 180,
      subtotal,
      activityFee,
      discount: 0,
      totalAmount: subtotal + activityFee,
      status: i < 2 ? 'paid' : 'unpaid',
      paymentDate: i < 2 ? format(subDays(today, 5), 'yyyy-MM-dd') : undefined,
      paymentMethod: i < 2 ? '微信支付' : undefined,
      items,
    });
  });
  elders.forEach((elder, i) => {
    const days = Math.floor((today.getDate() - 1) * 0.85);
    list.push({
      id: `b-${thisMonth}-${elder.id}`,
      elderId: elder.id,
      month: thisMonth,
      attendanceDays: days,
      dailyRate: 180,
      subtotal: days * 180,
      activityFee: 0,
      discount: 0,
      totalAmount: days * 180,
      status: 'unpaid',
      items: [],
    });
  });
  return list;
})();
