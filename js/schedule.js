// Tagesplan Dezember 2026 und Freischaltung nach Ortszeit des Handys.

export const YEAR = 2026;
export const SLOT_HOUR = { morning: 5, evening: 17 };

const M = 'morning', E = 'evening';
const row = (slot, mode, opener) => ({ slot, mode, opener });

export const DAYS = {
  1: row(E, 'olivia', 'Olivia'),
  2: row(M, 'together', 'Sven'), // verlegt: Sven hat abends Weihnachtsfeier
  3: row(E, 'olivia', 'Olivia'),
  4: row(M, 'together', 'Olivia'),
  5: row(M, 'together', 'Sven'),
  6: row(E, 'together', 'Olivia'),
  7: row(M, 'together', 'Sven'),
  8: row(E, 'olivia', 'Olivia'),
  9: row(E, 'together', 'Olivia'),
  10: row(E, 'olivia', 'Olivia'),
  11: row(M, 'together', 'Sven'),
  12: row(M, 'together', 'Olivia'),
  13: row(E, 'together', 'Sven'),
  14: row(M, 'together', 'Olivia'),
  15: row(E, 'olivia', 'Olivia'),
  16: row(E, 'together', 'Sven'),
  17: row(E, 'olivia', 'Olivia'),
  18: row(M, 'together', 'Olivia'),
  19: row(M, 'together', 'Sven'),
  20: row(E, 'together', 'Olivia'),
  21: row(M, 'together', 'Sven'),
  22: row(E, 'olivia', 'Olivia'),
  23: row(E, 'together', 'Olivia'),
  24: row(M, 'finale', 'beide'),
};

export function unlockAt(day) {
  return new Date(YEAR, 11, day, SLOT_HOUR[DAYS[day].slot], 0, 0, 0);
}

export function isUnlocked(day, now) {
  return now.getTime() >= unlockAt(day).getTime();
}

const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

export function unlockLabel(day) {
  const d = unlockAt(day);
  const hh = String(d.getHours()).padStart(2, '0');
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()}.12., ${hh}:00 Uhr`;
}

export function todayDoor(now) {
  if (now.getFullYear() !== YEAR || now.getMonth() !== 11) return null;
  const d = now.getDate();
  return d >= 1 && d <= 24 ? d : null;
}
