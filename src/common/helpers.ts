export const resObj = (
  statusCode: number,
  message: string,
  data?: any,
): {
  statusCode: number;
  message: string;
  data: any[] | null;
} => {
  return {
    statusCode,
    message,
    data: data || null,
  };
};

export const isDurationValid = (start: string, end: string): boolean => {
  if (start.length !== 5 || end.length !== 5 || start === end) return false;

  const startTimeNumbers = [Number(start.slice(0, 2)), Number(start.slice(3))];
  const endTimeNumbers = [Number(end.slice(0, 2)), Number(end.slice(3))];
  if (
    startTimeNumbers[0] < 0 ||
    startTimeNumbers[0] > 23 ||
    startTimeNumbers[1] < 0 ||
    startTimeNumbers[1] > 59 ||
    endTimeNumbers[0] < 0 ||
    endTimeNumbers[0] > 23 ||
    endTimeNumbers[0] < 0 ||
    endTimeNumbers[1] > 59 ||
    (startTimeNumbers[1] !== 0 && startTimeNumbers[1] !== 30) ||
    (endTimeNumbers[1] !== 0 && endTimeNumbers[1] !== 30)
  )
    return false;
  if (start < '07:00' || end > '23:00') return false;
  if (start > end) return false;

  return true;
};

export const isDateValid = (dateStr: string): boolean => {
  if (typeof dateStr !== 'string') return false;

  const parts = dateStr.split('-');

  if (
    parts.length !== 3 ||
    parts[0].length !== 4 ||
    parts[1].length !== 2 ||
    parts[2].length !== 2
  ) {
    return false;
  }

  const [year, month, day] = parts.map(Number);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const isDatePast = (dateStr: string): boolean => {
  if (!isDateValid(dateStr)) {
    return false;
  }
  const todayStr = new Date().toISOString().slice(0, 10).toString();
  return dateStr < todayStr;
};
