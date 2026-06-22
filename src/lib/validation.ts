export const validateActivityTimes = (startTime: string | Date, endTime: string | Date): string | null => {
  const startDate = new Date(startTime);
  const endDate = new Date(endTime);
  
  if (endDate.getTime() <= startDate.getTime()) {
    return 'End time must be later than the start time.';
  }
  
  return null;
};
