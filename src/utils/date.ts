import { format, parseISO, isSameDay, differenceInDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const fmtDate = (date: string | Date, fmt = 'yyyy-MM-dd') => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, fmt, { locale: zhCN });
};

export const fmtDateTime = (date: string | Date) => {
  return fmtDate(date, 'yyyy-MM-dd HH:mm');
};

export const fmtDateCN = (date: string | Date) => {
  return fmtDate(date, 'yyyy年M月d日');
};

export const fmtWeekday = (date: string | Date) => {
  return fmtDate(date, 'EEEE');
};

export const todayStr = () => format(new Date(), 'yyyy-MM-dd');

export const nowTimeStr = () => format(new Date(), 'HH:mm');

export const todayIs = (date: string) => {
  return isSameDay(parseISO(date), new Date());
};

export const daysBetween = (d1: string, d2: string) => {
  return differenceInDays(parseISO(d1), parseISO(d2));
};

export const getMonthRange = (monthStr: string) => {
  const [y, m] = monthStr.split('-').map(Number);
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0);
  return {
    start: format(start, 'yyyy-MM-dd'),
    end: format(end, 'yyyy-MM-dd'),
    daysInMonth: end.getDate(),
  };
};

export const timeAgo = (dateStr: string) => {
  const now = new Date();
  const date = parseISO(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;
  return fmtDate(dateStr);
};
