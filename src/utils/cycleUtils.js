import { PHASES } from '../data/phases';

/**
 * Calculates phase boundaries based on cycle length.
 * Ovulation is estimated at cycleLength - 14 days.
 *
 * Menstruation:  days 1–5
 * Follicular:    days 6 – (ovulationDay - 1)
 * Ovulation:     ovulationDay – (ovulationDay + 3)
 * Luteal:        (ovulationDay + 4) – cycleLength
 */
export function getPhaseBoundaries(cycleLength = 28) {
  const ovulationDay = cycleLength - 14;
  return {
    menstruationEnd: 5,
    follicularEnd: ovulationDay - 1,
    ovulationEnd: ovulationDay + 3,
    lutealEnd: cycleLength,
  };
}

export function getCurrentPhase(periodStartDate, cycleLength = 28) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(periodStartDate);
  start.setHours(0, 0, 0, 0);

  const diffMs = today - start;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  const dayInCycle = ((diffDays % cycleLength) + cycleLength) % cycleLength + 1;

  const { menstruationEnd, follicularEnd, ovulationEnd } = getPhaseBoundaries(cycleLength);

  let phaseId;
  if (dayInCycle <= menstruationEnd) {
    phaseId = 'menstruation';
  } else if (dayInCycle <= follicularEnd) {
    phaseId = 'follicular';
  } else if (dayInCycle <= ovulationEnd) {
    phaseId = 'ovulation';
  } else {
    phaseId = 'luteal';
  }

  return {
    phase: PHASES[phaseId],
    dayInCycle,
    cycleLength,
  };
}

export function getNextPhaseName(phaseId) {
  const order = ['menstruation', 'follicular', 'ovulation', 'luteal'];
  const idx = order.indexOf(phaseId);
  const next = order[(idx + 1) % order.length];
  return PHASES[next].name;
}

export function getDaysUntilNextPhase(dayInCycle, cycleLength = 28) {
  const { menstruationEnd, follicularEnd, ovulationEnd, lutealEnd } = getPhaseBoundaries(cycleLength);
  if (dayInCycle <= menstruationEnd) return menstruationEnd - dayInCycle + 1;
  if (dayInCycle <= follicularEnd) return follicularEnd - dayInCycle + 1;
  if (dayInCycle <= ovulationEnd) return ovulationEnd - dayInCycle + 1;
  return lutealEnd - dayInCycle + 1;
}

export function calculateCycleLength(firstPeriodDate, secondPeriodDate) {
  const first = new Date(firstPeriodDate);
  first.setHours(0, 0, 0, 0);
  const second = new Date(secondPeriodDate);
  second.setHours(0, 0, 0, 0);
  const diff = Math.round((second - first) / (1000 * 60 * 60 * 24));
  // Sanity check: cycle lengths typically between 21 and 35 days
  if (diff >= 21 && diff <= 35) return diff;
  return 28; // fallback
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateShort(date) {
  return new Date(date).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Returns the predicted next period start date.
 */
export function getNextPeriodDate(lastPeriodStart, cycleLength = 28) {
  const start = new Date(lastPeriodStart);
  start.setHours(0, 0, 0, 0);
  const next = new Date(start);
  next.setDate(next.getDate() + cycleLength);
  return next;
}

/**
 * Returns days until next period (negative if overdue).
 */
export function getDaysUntilNextPeriod(lastPeriodStart, cycleLength = 28) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const next = getNextPeriodDate(lastPeriodStart, cycleLength);
  return Math.round((next - today) / (1000 * 60 * 60 * 24));
}

/**
 * Returns an array of Date objects representing all days in a given month (year, month 0-indexed).
 */
export function getCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days = [];
  // Leading empty slots so week starts on Monday
  let startDow = firstDay.getDay(); // 0=Sun
  startDow = startDow === 0 ? 6 : startDow - 1; // shift to Mon=0
  for (let i = 0; i < startDow; i++) days.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(new Date(year, month, d));
  }
  return days;
}

/**
 * Given a list of cycle records [{startDate, endDate?, length}], returns a Set of
 * date strings ('YYYY-MM-DD') that fall within period days.
 * If endDate is provided it is used; otherwise defaults to 5 days.
 */
export function getPeriodDays(cycles) {
  const set = new Set();
  cycles.forEach(({ startDate, endDate }) => {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = endDate ? new Date(endDate) : new Date(start);
    if (!endDate) end.setDate(end.getDate() + 4); // varsayılan 5 gün
    end.setHours(0, 0, 0, 0);
    const d = new Date(start);
    while (d <= end) {
      set.add(d.toISOString().slice(0, 10));
      d.setDate(d.getDate() + 1);
    }
  });
  return set;
}

/**
 * Returns a Set of date strings for estimated ovulation days across all cycles.
 */
export function getOvulationDays(cycles) {
  const set = new Set();
  cycles.forEach(({ startDate, length = 28 }) => {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const ovDay = new Date(start);
    ovDay.setDate(ovDay.getDate() + (length - 14));
    set.add(ovDay.toISOString().slice(0, 10));
  });
  return set;
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
