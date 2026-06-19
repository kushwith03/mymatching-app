import { useMemo } from 'react';

export function useDateRangeFilter(datePreset: 'today' | 'tomorrow' | 'weekend' | 'all') {
  return useMemo(() => {
    let startDate: string | undefined;
    let endDate: string | undefined;
    
    const now = new Date();
    
    if (datePreset === 'today') {
      startDate = new Date(now.setHours(0, 0, 0, 0)).toISOString();
      endDate = new Date(now.setHours(23, 59, 59, 999)).toISOString();
    } else if (datePreset === 'tomorrow') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      startDate = new Date(tomorrow.setHours(0, 0, 0, 0)).toISOString();
      endDate = new Date(tomorrow.setHours(23, 59, 59, 999)).toISOString();
    } else if (datePreset === 'weekend') {
      const nextSaturday = new Date();
      nextSaturday.setDate(now.getDate() + (6 - now.getDay()) % 7);
      const nextSunday = new Date(nextSaturday);
      nextSunday.setDate(nextSaturday.getDate() + 1);
      startDate = new Date(nextSaturday.setHours(0, 0, 0, 0)).toISOString();
      endDate = new Date(nextSunday.setHours(23, 59, 59, 999)).toISOString();
    }

    return { startDate, endDate };
  }, [datePreset]);
}
