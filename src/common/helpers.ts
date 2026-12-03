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
  if (typeof dateStr !== "string") return false;

  const parts = dateStr.split("-");

  if (parts.length !== 3) return false;

  const yearStr = parts[0];
  const monthStr = parts[1];
  const dayStr = parts[2];

  if (yearStr.length !== 4) return false;
  if (monthStr.length !== 2) return false;
  if (dayStr.length !== 2) return false;

  if (Number.isNaN(Number(yearStr))) return false;
  if (Number.isNaN(Number(monthStr))) return false;
  if (Number.isNaN(Number(dayStr))) return false;

  if (monthStr < "01" || monthStr > "12") return false;

  const month = Number(monthStr);
  const day = Number(dayStr);
  const year = Number(yearStr);

  const daysInMonth: { [key: number]: number } = {
    1: 31,
    2: 28,
    3: 31,
    4: 30,
    5: 31,
    6: 30,
    7: 31,
    8: 31,
    9: 30,
    10: 31,
    11: 30,
    12: 31,
  };

  const isLeapYear =
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

  if (isLeapYear) {
    daysInMonth[2] = 29;
  }

  if (day < 1 || day > daysInMonth[month]) return false;

  return true;
};

export const isDatePast = (dateStr: string): boolean => {
  if (!isDateValid(dateStr)) {
    return true;
  }
  const todayStr = new Date().toISOString().slice(0, 10).toString();
  return dateStr < todayStr;
};
