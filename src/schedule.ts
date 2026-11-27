/**
 * The care-schedule engine.
 *
 * Every date a reader sees — Biscuit's age, each vaccine's due date,
 * whether a dose is current or coming due, what gets done at the booked
 * visit, and when to come back after it — is calculated here from two
 * kinds of facts in `src/data.ts`: a birthdate, and a vaccine history
 * of (given date + validity in months). Nothing derived is stored.
 *
 * All arithmetic is calendar arithmetic on ISO dates (YYYY-MM-DD),
 * done in UTC so a build never depends on the machine's timezone:
 * adding 12 months to 20 Jun 2025 gives 20 Jun 2026, and a dose given
 * on 31 Jan rolls to the last day of the target month rather than
 * spilling into the next one.
 */
import { appointment, pet, vaccineHistory, type VaccineRecord } from "./data";

/* ---------- primitives ---------- */

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export interface CalDate {
  y: number;
  m: number; // 1–12
  d: number;
}

export function parseISO(iso: string): CalDate {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

function toUTC({ y, m, d }: CalDate): Date {
  return new Date(Date.UTC(y, m - 1, d));
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Add calendar months, clamping the day to the target month's length. */
export function addMonths(date: CalDate, months: number): CalDate {
  const total = date.y * 12 + (date.m - 1) + months;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  return { y, m, d: Math.min(date.d, daysInMonth(y, m)) };
}

export function addDays(date: CalDate, days: number): CalDate {
  const t = toUTC(date);
  t.setUTCDate(t.getUTCDate() + days);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

/** Whole days from a to b (positive when b is later). */
export function daysBetween(a: CalDate, b: CalDate): number {
  return Math.round((toUTC(b).getTime() - toUTC(a).getTime()) / 86_400_000);
}

export function compare(a: CalDate, b: CalDate): number {
  return daysBetween(b, a);
}

/* ---------- formatting ---------- */

export function formatLong(date: CalDate): string {
  return `${date.d} ${MONTHS[date.m - 1]} ${date.y}`;
}

export function formatShort(date: CalDate): string {
  return `${date.d} ${MONTHS_SHORT[date.m - 1]} ${date.y}`;
}

export function formatWithWeekday(date: CalDate): string {
  return `${WEEKDAYS[toUTC(date).getUTCDay()]}, ${formatLong(date)}`;
}

export function formatShortWithWeekday(date: CalDate): string {
  const wd = WEEKDAYS[toUTC(date).getUTCDay()].slice(0, 3);
  return `${wd} ${formatShort(date)}`;
}

/* ---------- the pet, aged by arithmetic ---------- */

/** Age at a given date, as whole years and leftover months. */
export function ageAt(birthISO: string, atISO: string): { years: number; months: number; label: string } {
  const birth = parseISO(birthISO);
  const at = parseISO(atISO);
  let months = (at.y - birth.y) * 12 + (at.m - birth.m);
  if (at.d < birth.d) months -= 1;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const label =
    rest === 0 ? `${years} years` : `${years} years, ${rest} month${rest === 1 ? "" : "s"}`;
  return { years, months: rest, label };
}

/* ---------- the vaccine schedule ---------- */

export type DoseStatus = "current" | "due-soon" | "due-at-visit" | "overdue";

export interface ScheduledDose {
  record: VaccineRecord;
  given: CalDate;
  due: CalDate;
  status: DoseStatus;
  /** Human phrasing of the status, relative to a reference date. */
  statusLabel: string;
}

const DUE_SOON_DAYS = 45;
/** A booster may be given a little early, so a dose falling due within
 *  a month after the visit is simply done at the visit. */
const VISIT_WINDOW_DAYS = 30;

function statusFor(due: CalDate, reference: CalDate, visit: CalDate): { status: DoseStatus; label: string } {
  const untilDue = daysBetween(reference, due);
  const sinceDue = daysBetween(due, visit); // > 0 when the due date precedes the visit
  if (daysBetween(visit, due) <= VISIT_WINDOW_DAYS && sinceDue <= DUE_SOON_DAYS) {
    return { status: "due-at-visit", label: "Falling due — done at this visit" };
  }
  if (untilDue < 0) return { status: "overdue", label: `Overdue by ${-untilDue} day${untilDue === -1 ? "" : "s"}` };
  if (untilDue <= DUE_SOON_DAYS) return { status: "due-soon", label: `Due in ${untilDue} days` };
  return { status: "current", label: "Current" };
}

/**
 * The full schedule, earliest due first, with every due date derived
 * from its record's given date + validity. `referenceISO` is "today"
 * for status purposes — the templates pass the booking date, so the
 * output is stable and reproducible.
 */
export function buildSchedule(referenceISO: string, visitISO: string): ScheduledDose[] {
  const reference = parseISO(referenceISO);
  const visit = parseISO(visitISO);
  return vaccineHistory
    .map((record) => {
      const given = parseISO(record.given);
      const due = addMonths(given, record.validityMonths);
      const { status, label } = statusFor(due, reference, visit);
      return { record, given, due, status, statusLabel: label };
    })
    .sort((a, b) => compare(a.due, b.due));
}

/** Doses that will be administered at the booked visit. */
export function dosesAtVisit(schedule: ScheduledDose[]): ScheduledDose[] {
  return schedule.filter((d) => d.status === "due-at-visit" || d.status === "overdue");
}

/**
 * When to come back after the visit: the earliest due date among the
 * doses NOT redone at the visit, and — for doses that are redone — the
 * following cycle matters, so the return date is the earlier of those
 * two horizons. In practice: the first thing that next needs doing.
 */
export function nextReturnDate(schedule: ScheduledDose[], visitISO: string): CalDate {
  const visit = parseISO(visitISO);
  const candidates: CalDate[] = [];
  for (const dose of schedule) {
    if (dose.status === "due-at-visit" || dose.status === "overdue") {
      // Redone at the visit: its next due date is one validity later.
      candidates.push(addMonths(dose.due, dose.record.validityMonths));
    } else if (compare(dose.due, visit) > 0) {
      candidates.push(dose.due);
    }
  }
  candidates.sort(compare);
  return candidates[0] ?? addMonths(visit, 6);
}

/** A half-yearly weigh-in and dental re-check, counted from the visit. */
export function recheckDate(visitISO: string): CalDate {
  return addMonths(parseISO(visitISO), 6);
}

/* ---------- ready-made answers for the templates ---------- */

export const visitDate = parseISO(appointment.date);
export const schedule = buildSchedule(appointment.date, appointment.date);
export const visitDoses = dosesAtVisit(schedule);
export const returnDate = nextReturnDate(schedule, appointment.date);
export const recheck = recheckDate(appointment.date);
export const biscuitAge = ageAt(pet.birthdate, appointment.date);
export const birthDate = parseISO(pet.birthdate);
