import type { Elder, PersonalTip, Medication, DietaryRestriction } from '@/types';

const getMedicationTimeLabel = (t: Medication['timeOfDay']) => {
  const map = { morning: '早餐后', noon: '午餐后', evening: '晚餐后', night: '睡前' };
  return map[t];
};

const getDietaryTypeLabel = (t: DietaryRestriction['type']) => {
  const map = { allergy: '过敏', dislike: '不喜欢', medical: '医嘱禁食' };
  return map[t];
};

export function generatePersonalTips(elders: Elder[]): PersonalTip[] {
  const tips: PersonalTip[] = [];

  elders.forEach((elder) => {
    elder.medications.forEach((med) => {
      tips.push({
        id: `tip-${elder.id}-med-${med.id}`,
        elderId: elder.id,
        category: 'medication',
        priority: med.timeOfDay === 'morning' ? 'high' : 'medium',
        content: `${elder.name} - ${getMedicationTimeLabel(med.timeOfDay)}服用 ${med.name} ${med.dosage}（${med.frequency}）`,
        icon: 'Pill',
      });
    });

    elder.dietaryRestrictions.forEach((d) => {
      tips.push({
        id: `tip-${elder.id}-diet-${d.food}`,
        elderId: elder.id,
        category: 'dietary',
        priority: d.severity === 'severe' ? 'high' : 'low',
        content: `${elder.name} - ${getDietaryTypeLabel(d.type)}：${d.food}${d.severity === 'severe' ? '（严禁）' : ''}`,
        icon: 'UtensilsCrossed',
      });
    });

    if (elder.chronicDiseases.includes('高血压') || elder.chronicDiseases.includes('冠心病')) {
      tips.push({
        id: `tip-${elder.id}-health-bp`,
        elderId: elder.id,
        category: 'health',
        priority: 'high',
        content: `${elder.name} - 需监测血压，避免剧烈活动，保持情绪稳定`,
        icon: 'HeartPulse',
      });
    }

    if (elder.chronicDiseases.includes('2型糖尿病') || elder.chronicDiseases.includes('糖尿病')) {
      tips.push({
        id: `tip-${elder.id}-health-dm`,
        elderId: elder.id,
        category: 'health',
        priority: 'high',
        content: `${elder.name} - 糖尿病患者，需控制饮食，注意低糖`,
        icon: 'Activity',
      });
    }

    if (elder.chronicDiseases.includes('阿尔茨海默症早期')) {
      tips.push({
        id: `tip-${elder.id}-emotion-ad`,
        elderId: elder.id,
        category: 'emotion',
        priority: 'high',
        content: `${elder.name} - 记忆减退，需耐心沟通，多陪伴多交流`,
        icon: 'Brain',
      });
    }

    if (elder.chronicDiseases.includes('慢性支气管炎')) {
      tips.push({
        id: `tip-${elder.id}-health-bronch`,
        elderId: elder.id,
        category: 'health',
        priority: 'medium',
        content: `${elder.name} - 注意保暖，避免生冷食物，多喝水`,
        icon: 'Wind',
      });
    }

    if (elder.age >= 80) {
      tips.push({
        id: `tip-${elder.id}-activity-age`,
        elderId: elder.id,
        category: 'activity',
        priority: 'medium',
        content: `${elder.name} - 80岁以上，活动需有专人陪同，注意防跌倒`,
        icon: 'UserCheck',
      });
    }
  });

  return tips.sort((a, b) => {
    const rank = { high: 0, medium: 1, low: 2 };
    return rank[a.priority] - rank[b.priority];
  });
}

export function getElderTips(elderId: string, allTips: PersonalTip[]): PersonalTip[] {
  return allTips.filter((t) => t.elderId === elderId);
}

export function getTipCategoryLabel(cat: PersonalTip['category']) {
  const map = {
    medication: '用药提醒',
    dietary: '饮食注意',
    health: '健康监测',
    activity: '活动安全',
    emotion: '心理关怀',
  };
  return map[cat];
}

export function getTipCategoryColor(cat: PersonalTip['category']) {
  const map = {
    medication: 'text-blue-600 bg-blue-50',
    dietary: 'text-orange-600 bg-orange-50',
    health: 'text-rose-600 bg-rose-50',
    activity: 'text-emerald-600 bg-emerald-50',
    emotion: 'text-violet-600 bg-violet-50',
  };
  return map[cat];
}
