export const validateActivityTimes = (
  startTime: string | Date,
  endTime: string | Date,
): string | null => {
  const startDate = new Date(startTime);
  const endDate = new Date(endTime);

  if (endDate.getTime() <= startDate.getTime()) {
    return "End time must be later than the start time.";
  }

  return null;
};

export const validatePassword = (pass: string): string | null => {
  if (pass.length < 8) return "Password must be at least 8 characters long";
  if (!/[A-Z]/.test(pass))
    return "Password must contain at least one uppercase letter";
  if (!/[a-z]/.test(pass))
    return "Password must contain at least one lowercase letter";
  if (!/[0-9]/.test(pass)) return "Password must contain at least one number";
  if (!/[\W_]/.test(pass))
    return "Password must contain at least one special character";
  return null;
};
