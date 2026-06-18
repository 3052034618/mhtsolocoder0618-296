import type { CareRecord, Elder, HealthAlert } from '@/types';
import { todayStr } from './date';

interface BPReading {
  systolic: number;
  diastolic: number;
}

function parseBP(bp?: string): BPReading | null {
  if (!bp) return null;
  const parts = bp.split('/');
  if (parts.length !== 2) return null;
  const s = parseInt(parts[0], 10);
  const d = parseInt(parts[1], 10);
  if (isNaN(s) || isNaN(d)) return null;
  return { systolic: s, diastolic: d };
}

function isBPHigh(bp: BPReading): boolean {
  return bp.systolic >= 140 || bp.diastolic >= 90;
}

export function detectHealthAlerts(records: CareRecord[], elders: Elder[]): HealthAlert[] {
  const alerts: HealthAlert[] = [];
  const elderIds = elders.map((e) => e.id);

  elderIds.forEach((elderId) => {
    const elderRecords = records
      .filter((r) => r.elderId === elderId)
      .sort((a, b) => b.date.localeCompare(a.date));

    if (elderRecords.length === 0) return;
    const elder = elders.find((e) => e.id === elderId)!;

    const recent7 = elderRecords.slice(0, 7);
    const recent3 = elderRecords.slice(0, 3);

    let highBPCount = 0;
    let lastHighBP = '';
    recent7.forEach((r) => {
      const bp = parseBP(r.bloodPressure);
      if (bp && isBPHigh(bp)) {
        highBPCount++;
        if (!lastHighBP) lastHighBP = r.bloodPressure || '';
      }
    });

    if (highBPCount >= 3) {
      alerts.push({
        id: `alert-bp-${elderId}`,
        elderId,
        type: 'blood_pressure',
        severity: highBPCount >= 5 ? 'high' : 'medium',
        description: `${elder.name} 近7天有${highBPCount}天血压偏高${lastHighBP ? `（最高 ${lastHighBP}mmHg）` : ''}，建议关注并安排复查`,
        detectedDate: todayStr(),
        status: 'pending',
      });
    }

    const sadOrIrritableDays = recent3.filter(
      (r) => r.mood === 'sad' || r.mood === 'irritable',
    ).length;
    if (sadOrIrritableDays >= 3) {
      alerts.push({
        id: `alert-mood-${elderId}`,
        elderId,
        type: 'mood',
        severity: 'high',
        description: `${elder.name} 连续${sadOrIrritableDays}天情绪低落/烦躁，请关注其心理状态，建议安排家属多陪伴交流`,
        detectedDate: todayStr(),
        status: 'pending',
      });
    } else if (sadOrIrritableDays >= 2) {
      alerts.push({
        id: `alert-mood-${elderId}`,
        elderId,
        type: 'mood',
        severity: 'medium',
        description: `${elder.name} 近3天有${sadOrIrritableDays}天情绪不佳，建议多关怀交流`,
        detectedDate: todayStr(),
        status: 'pending',
      });
    }

    const missedMedDays = recent3.filter((r) => !r.medicationTaken && elder.medications.length > 0).length;
    if (missedMedDays >= 2 && elder.medications.length > 0) {
      alerts.push({
        id: `alert-med-${elderId}`,
        elderId,
        type: 'medication',
        severity: 'medium',
        description: `${elder.name} 近3天有${missedMedDays}天未按时服药，请确认原因并加强提醒`,
        detectedDate: todayStr(),
        status: 'pending',
      });
    }

    const lowAppetiteDays = recent3.filter(
      (r) => r.mealBreakfast === 'poor' && r.mealLunch === 'poor' && r.mealDinner === 'poor',
    ).length;
    if (lowAppetiteDays >= 2) {
      alerts.push({
        id: `alert-health-${elderId}-appetite`,
        elderId,
        type: 'health',
        severity: 'low',
        description: `${elder.name} 连续${lowAppetiteDays}天食欲不佳，建议关注并了解原因`,
        detectedDate: todayStr(),
        status: 'pending',
      });
    }
  });

  return alerts.sort((a, b) => {
    const rank = { high: 0, medium: 1, low: 2 };
    return rank[a.severity] - rank[b.severity];
  });
}

export function getAlertTypeLabel(t: HealthAlert['type']) {
  const map = {
    blood_pressure: '血压异常',
    mood: '情绪异常',
    medication: '用药异常',
    health: '健康提醒',
  };
  return map[t];
}

export function getAlertSeverityLabel(s: HealthAlert['severity']) {
  const map = { high: '紧急', medium: '关注', low: '提示' };
  return map[s];
}

export function getAlertSeverityColor(s: HealthAlert['severity']) {
  const map = {
    high: 'bg-danger text-white',
    medium: 'bg-warning text-warning-foreground',
    low: 'bg-blue-500 text-white',
  };
  return map[s];
}

export function getAlertStatusLabel(s: HealthAlert['status']) {
  const map = { pending: '待处理', processing: '处理中', resolved: '已解决' };
  return map[s];
}

export function getAlertStatusColor(s: HealthAlert['status']) {
  const map = {
    pending: 'bg-danger/10 text-danger border-danger/30',
    processing: 'bg-warning/10 text-warning-foreground border-warning/30',
    resolved: 'bg-success/10 text-success border-success/30',
  };
  return map[s];
}
