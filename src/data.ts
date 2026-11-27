/**
 * Paw & Co. — the raw record.
 *
 * This file holds only facts as they were recorded: who the clinic is,
 * who Biscuit is, when he was born, and when each vaccine was actually
 * given and how long it lasts. It deliberately contains NO due dates,
 * NO ages and NO "next visit" — those are worked out by the schedule
 * engine in `src/schedule.ts`, so editing a birthdate or a vaccine date
 * here moves every derived date in every output.
 *
 * Everything here is fictional sample data.
 */

export const clinic = {
  name: "Paw & Co.",
  fullName: "Paw & Co. Veterinary Clinic",
  tagline: "Gentle care for small paws and big personalities.",
  addressLines: ["48 Willow Lane", "Maplewood, OR 97000"],
  phone: "+1 (555) 013-2048",
  phoneHref: "tel:+15550132048",
  email: "hello@pawandco.example",
  site: "pawandco.example",
  hours: "Mon–Sat, 8:00 AM – 6:00 PM",
} as const;

export const owner = {
  firstName: "Lena",
  fullName: "Lena Fischer",
  phone: "+1 (555) 014-7782",
  address: "9 Birchwood Close, Maplewood",
} as const;

/** The patient record, as written on the day Biscuit was registered. */
export const pet = {
  name: "Biscuit",
  species: "Dog",
  breed: "Pembroke Welsh Corgi",
  sex: "Male, neutered",
  /** ISO date. His age everywhere is computed from this — see schedule.ts. */
  birthdate: "2022-03-14",
  colour: "Red & white",
  microchip: "985 112 003 447 821",
  registeredWith: "Paw & Co. since 6 Jun 2022",
  temperament: "Friendly, food-motivated, brave at the vet",
  allergies: "None known",
  weightKg: 12.4,
  weightNote: "Ideal for his frame — keep it there",
} as const;

export const vet = {
  name: "Dr. Priya Nair",
  role: "Lead veterinarian",
} as const;

/**
 * The booked visit. The date is an ISO fact; which vaccines fall due at
 * it, and what happens next, is the engine's business, not this file's.
 */
export const appointment = {
  kind: "Annual wellness exam",
  /** ISO date of the visit. */
  date: "2026-06-16",
  time: "10:30 AM",
  arriveBy: "10:15 AM",
  durationMinutes: 45,
  vetName: "Dr. Priya Nair",
  room: "Exam Room 2",
  code: "PC-2026-0616-B",
  manageHref: "https://pawandco.example/appointments/PC-2026-0616-B",
  bringNote: "A fresh stool sample if you can, plus Biscuit's favourite treats — we will do the rest.",
} as const;

/**
 * Vaccine history: what was given, when, and how long a dose stays
 * valid. The due date of each is `given + validityMonths`, computed by
 * the engine — it is intentionally not written anywhere in this repo.
 */
export interface VaccineRecord {
  name: string;
  detail: string;
  /** ISO date the last dose was given. */
  given: string;
  /** How long that dose remains valid, in calendar months. */
  validityMonths: number;
  batch: string;
}

export const vaccineHistory: VaccineRecord[] = [
  { name: "Rabies", detail: "3-year dose", given: "2023-06-20", validityMonths: 36, batch: "RB-4417" },
  { name: "DHPP", detail: "distemper combo, annual", given: "2025-06-20", validityMonths: 12, batch: "DH-2093" },
  { name: "Leptospirosis", detail: "annual", given: "2025-06-20", validityMonths: 12, batch: "LP-7781" },
  { name: "Bordetella", detail: "kennel cough, 6-monthly", given: "2025-12-09", validityMonths: 6, batch: "BD-5520" },
  { name: "Canine influenza", detail: "annual", given: "2025-12-09", validityMonths: 12, batch: "CI-3314" },
];

/** Weight readings from past visits (kg), oldest first. */
export const weightLog: Array<{ date: string; kg: number; note: string }> = [
  { date: "2025-06-20", kg: 13.1, note: "Slightly round — portion plan agreed" },
  { date: "2025-09-12", kg: 12.8, note: "Trending down, well done" },
  { date: "2025-12-09", kg: 12.6, note: "Steady" },
  { date: "2026-03-06", kg: 12.4, note: "Ideal — hold here" },
];

export interface CareNote {
  title: string;
  body: string;
}

export const careNotes: CareNote[] = [
  { title: "Back & joints", body: "A long back needs ramps, not jumps. Ramp for the car and the sofa; no fetch on stairs." },
  { title: "Teeth", body: "Mild tartar on the upper molars. Brush twice a week; re-check booked with the wellness exam." },
  { title: "Coat", body: "Double coat, shedding season in spring. Weekly brush-outs; never shave a corgi coat." },
];

export interface PriceLine {
  label: string;
  detail: string;
  amountCents: number;
}

export const estimateLines: PriceLine[] = [
  { label: "Wellness exam", detail: "full nose-to-tail check", amountCents: 6500 },
  { label: "Rabies booster", detail: "falls due at this visit", amountCents: 2800 },
  { label: "DHPP booster", detail: "falls due at this visit", amountCents: 3200 },
  { label: "Leptospirosis booster", detail: "falls due at this visit", amountCents: 3000 },
  { label: "Bordetella booster", detail: "falls due at this visit", amountCents: 2400 },
];

export const estimateTotalCents = estimateLines.reduce((sum, line) => sum + line.amountCents, 0);

export const recordFinePrint = [
  "Fictional sample record from the Paw & Co. template kit. The clinic, the patient and the owner are not real, and no real animal's history is shown.",
  "Due dates on this record are calculated from the dates doses were given and each vaccine's validity period. If a date above looks wrong, the given-date is the one to correct.",
];

/** Format integer cents as dollars, e.g. 4800 -> "$48.00". */
export function usd(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
