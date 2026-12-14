import { tasksOnDate } from "./tracker/tracker-data";

export type PaintedDay = {
  fill: string;
  border?: string;
  /** Tracker edge color when it should stay different from the calendar fill. */
  trackerFill?: string;
};

/** General submission yellow (calendar fill). Tracker top wash is a pale mix of this. */
export const GENERAL_SUBMISSION_COLOR = "#ffed93";

/** Keys are `year-monthIndex-day`. Month index is 0–11. */
export const PAINTED_DAYS: Record<string, PaintedDay> = {
  "2026-11-15": { fill: GENERAL_SUBMISSION_COLOR },
  "2026-11-16": { fill: "#E31837" },
  "2026-11-17": { fill: "#0070C0" },
  "2026-11-20": { fill: "#0070C0" },
  "2026-11-21": { fill: "#E31837" },
  "2026-11-22": { fill: "#E31837" },
  "2026-11-23": { fill: "#E31837", border: GENERAL_SUBMISSION_COLOR, trackerFill: GENERAL_SUBMISSION_COLOR },
  "2026-11-24": { fill: "#0070C0" },
  "2026-11-25": { fill: GENERAL_SUBMISSION_COLOR },
  "2026-11-31": { fill: "#0070C0" },
  "2027-0-1": { fill: "#0070C0" },
  "2027-0-3": { fill: "#0070C0" },
  "2027-0-4": { fill: "#0070C0" },
  "2027-0-5": { fill: "#E31837" },
  "2027-0-6": { fill: "#E31837" },
  "2027-0-7": { fill: "#E31837" },
  "2027-0-8": { fill: "#E31837", border: GENERAL_SUBMISSION_COLOR, trackerFill: GENERAL_SUBMISSION_COLOR },
  "2027-0-10": { fill: "#0070C0" },
  "2027-0-11": { fill: "#E31837" },
  "2027-0-12": { fill: "#0070C0", border: "#E31837", trackerFill: "#0070C0" },
  "2027-0-13": { fill: "#E31837" },
  "2027-0-14": { fill: "#0070C0", border: "#E31837", trackerFill: "#0070C0" },
  "2027-0-15": { fill: "#E31837", border: GENERAL_SUBMISSION_COLOR, trackerFill: GENERAL_SUBMISSION_COLOR },
  "2027-0-20": { fill: "#0070C0" },
  "2027-0-28": { fill: "#0070C0" },
};

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function paintedDay(year: number, monthIndex: number, day: number): PaintedDay | undefined {
  return PAINTED_DAYS[`${year}-${monthIndex}-${day}`];
}

export function paintedDayByIso(iso: string): PaintedDay | undefined {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  return paintedDay(year, month - 1, day);
}

function mixHex(hex: string, toward: string, amount: number): string {
  const channels = (value: string) => {
    const raw = value.replace("#", "");
    return [0, 2, 4].map((start) => Number.parseInt(raw.slice(start, start + 2), 16));
  };
  const [red, green, blue] = channels(hex);
  const [towardRed, towardGreen, towardBlue] = channels(toward);
  const mix = (from: number, to: number) => Math.round(from + (to - from) * amount);
  const part = (value: number) => value.toString(16).padStart(2, "0");
  return `#${part(mix(red, towardRed))}${part(mix(green, towardGreen))}${part(mix(blue, towardBlue))}`;
}

/** Fill, then border, in calendar order. Repeated neighbors are kept once. */
function cardPaintColors(dates: string[]): string[] {
  const colors: string[] = [];
  for (const date of dates) {
    const paint = paintedDayByIso(date);
    if (!paint) continue;
    const color = paint.trackerFill ?? paint.fill;
    if (color && colors[colors.length - 1] !== color) colors.push(color);
  }
  return colors;
}

/** Client-action red. */
export const CLIENT_TASK_COLOR = "#E31837";

/** Pale calendar color along the top edge. An optional bottom color fades in at the foot. */
export function trackerCardBackground(dates: string[], color?: string, bottom?: string): string {
  const colors = color
    ? [mixHex(color, "#ffffff", 0.68)]
    : cardPaintColors(dates).map((entry) => mixHex(entry, "#ffffff", 0.68));
  const top = colors[0] ?? "#e7f1fa";
  if (!bottom) {
    return `linear-gradient(180deg, ${top} 0%, #ffffff 20%, #ffffff 100%)`;
  }
  const foot = mixHex(bottom, "#ffffff", 0.42);
  return `linear-gradient(180deg, ${top} 0%, #ffffff 22%, #ffffff 74%, ${foot} 100%)`;
}

export function paintedIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

export function paintedTrackerDates(): { date: string; label: string }[] {
  return Object.keys(PAINTED_DAYS)
    .map((key) => {
      const [year, monthIndex, day] = key.split("-").map(Number);
      return {
        date: paintedIsoDate(year, monthIndex, day),
        label: `${day}.${MONTH_SHORT[monthIndex]}.${year}`,
        sort: year * 10000 + (monthIndex + 1) * 100 + day,
      };
    })
    .sort((left, right) => left.sort - right.sort)
    .map(({ date, label }) => ({ date, label }));
}

export type TrackerCardSpec = {
  id: string;
  label: string;
  /** Calendar dates that open this card. The first 25 Dec card is the one Dec 25 opens. */
  opensFrom: string[];
  taskDates: string[];
  /** Dates whose calendar colors paint the card. Defaults to `taskDates`. */
  paintDates?: string[];
  /** Replaces the percent bar when the client must act before the project can continue. */
  notice?: string;
  /** Color that fades in along the bottom of the tracker card. */
  gradientBottom?: string;
  /** Client has approved this finished tracker. Until then a finished card stays at 99%. */
  approved?: boolean;
};

export const APPROVED_STORAGE = "unaids-approved-cards";
export const APPROVED_FILL = "#16A34A";

export function readApprovedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(APPROVED_STORAGE);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

/** Calendar dates that open an approved tracker, including cards approved in the data. */
export function approvedCalendarDates(extraApproved: readonly string[]): Set<string> {
  const extra = new Set(extraApproved);
  const dates = new Set<string>();
  for (const card of TRACKER_CARDS) {
    if (card.approved === true || extra.has(card.id)) {
      for (const date of card.opensFrom) dates.add(date);
    }
  }
  return dates;
}

/** Called when the approval email succeeds. Saves the card in this browser and returns its calendar dates. */
export function saveApprovedCard(id: string): string[] {
  const current = readApprovedIds();
  if (!current.includes(id)) {
    window.localStorage.setItem(APPROVED_STORAGE, JSON.stringify([...current, id]));
  }
  return TRACKER_CARDS.find((card) => card.id === id)?.opensFrom ?? [];
}

/** Backend list is the source of truth for the calendar and the tracker. */
export async function loadApprovedCards(): Promise<string[]> {
  try {
    const response = await fetch("/unaids/approved", { cache: "no-store" });
    if (!response.ok) return [];
    const body = (await response.json()) as { ids?: unknown };
    const allowed = new Set(TRACKER_CARDS.map((card) => card.id));
    const ids = Array.isArray(body.ids)
      ? body.ids.filter((id): id is string => typeof id === "string" && allowed.has(id))
      : [];
    window.localStorage.setItem(APPROVED_STORAGE, JSON.stringify(ids));
    return ids;
  } catch {
    return [];
  }
}

/** Approved dates use the completed green. Other dates keep their calendar color. */
export function calendarDayPaint(
  year: number,
  monthIndex: number,
  day: number,
  approvedDates: ReadonlySet<string>,
): PaintedDay | undefined {
  const paint = paintedDay(year, monthIndex, day);
  const iso = paintedIsoDate(year, monthIndex, day);
  if (!approvedDates.has(iso)) return paint;
  if (iso === "2026-12-15") return paint;
  return paint ? { ...paint, fill: APPROVED_FILL, border: paint.border ? APPROVED_FILL : undefined } : { fill: APPROVED_FILL };
}

export const TRACKER_CARDS: TrackerCardSpec[] = [
  { id: "2026-12-14", label: "14.Dec.2026", opensFrom: ["2026-12-15"], taskDates: ["2026-12-14"] },
  { id: "2026-12-15", label: "15.Dec.2026", opensFrom: [], taskDates: ["2026-12-15"], paintDates: ["2026-12-15"] },
  {
    id: "2026-12-16",
    label: "16.Dec.2026",
    opensFrom: ["2026-12-16"],
    taskDates: ["2026-12-16"],
    notice: "Client Action Needed",
  },
  { id: "2026-12-17", label: "17.Dec.2026", opensFrom: ["2026-12-17"], taskDates: ["2026-12-17"] },
  { id: "2026-12-20", label: "20.Dec.2026", opensFrom: ["2026-12-20"], taskDates: ["2026-12-20"] },
  {
    id: "2026-12-21-23",
    label: "21-23.Dec.2026",
    opensFrom: ["2026-12-21", "2026-12-22"],
    taskDates: ["2026-12-21"],
    paintDates: ["2026-12-21"],
    notice: "Client Action Needed",
  },
  { id: "2026-12-23", label: "23.Dec.2026", opensFrom: ["2026-12-23"], taskDates: ["2026-12-23"] },
  { id: "2026-12-24", label: "24.Dec.2026", opensFrom: ["2026-12-24"], taskDates: ["2026-12-24"] },
  { id: "2026-12-25", label: "25.Dec.2026", opensFrom: ["2026-12-25"], taskDates: ["2026-12-25"] },
  { id: "2026-12-31", label: "31.Dec.2026", opensFrom: ["2026-12-31"], taskDates: ["2026-12-31"] },
  { id: "2027-01-01", label: "1.Jan.2027", opensFrom: ["2027-01-01"], taskDates: ["2027-01-01"] },
  { id: "2027-01-03", label: "3.Jan.2027", opensFrom: ["2027-01-03"], taskDates: ["2027-01-03"] },
  { id: "2027-01-04", label: "4.Jan.2027", opensFrom: ["2027-01-04"], taskDates: ["2027-01-04"] },
  {
    id: "2027-01-04-08",
    label: "4-8.Jan (Client Testing Window)",
    opensFrom: ["2027-01-05", "2027-01-06", "2027-01-07"],
    taskDates: ["2027-01-05", "2027-01-06", "2027-01-07"],
    paintDates: ["2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08"],
  },
  { id: "2027-01-08", label: "8.Jan.2027", opensFrom: ["2027-01-08"], taskDates: ["2027-01-08"] },
  { id: "2027-01-10", label: "10.Jan.2027", opensFrom: ["2027-01-10"], taskDates: ["2027-01-10"] },
  {
    id: "2027-01-11-15",
    label: "11-15.Jan (Client Testing Window)",
    opensFrom: ["2027-01-11", "2027-01-13"],
    taskDates: ["2027-01-11", "2027-01-13"],
    paintDates: ["2027-01-11", "2027-01-13", "2027-01-15"],
  },
  { id: "2027-01-12", label: "12.Jan.2027", opensFrom: ["2027-01-12"], taskDates: ["2027-01-12"] },
  { id: "2027-01-14", label: "14.Jan.2027", opensFrom: ["2027-01-14"], taskDates: ["2027-01-14"] },
  { id: "2027-01-15", label: "15.Jan.2027", opensFrom: ["2027-01-15"], taskDates: ["2027-01-15"] },
  {
    id: "2027-01-16-20",
    label: "16-20.Jan.2027",
    opensFrom: ["2027-01-16", "2027-01-17", "2027-01-18", "2027-01-19", "2027-01-20"],
    taskDates: ["2027-01-16"],
    paintDates: ["2027-01-16", "2027-01-17", "2027-01-18", "2027-01-19", "2027-01-20"],
  },
  {
    id: "2027-01-28",
    label: "28.JAN",
    opensFrom: ["2027-01-28"],
    taskDates: ["2027-01-28"],
  },
];

export const CALENDAR_TINT_MESSAGE_FEB_MAR = "Available End of Dec";
export const TRACKER_TINT_MESSAGE_DEC15_23 = "Available After Signing Contract...";
export const TRACKER_TINT_MESSAGE_DEC24_JAN = "Available After Client Discussion Phase...";

const INTERACTION_BLOCKED_CARD_IDS = new Set([
  "2026-12-15",
  "2026-12-16",
  "2026-12-17",
  "2026-12-20",
  "2026-12-21-23",
  "2026-12-23",
]);

function trackerCardBlockAnchor(card: TrackerCardSpec): string {
  const dates = [...card.opensFrom, ...card.taskDates];
  return dates.sort()[0] ?? "";
}

/** Tint overlay; blocked through client discussion (Dec) and Feb–Mar preview on calendar. */
export function isTrackerCardInteractionBlocked(cardId: string): boolean {
  if (INTERACTION_BLOCKED_CARD_IDS.has(cardId)) return true;
  const card = TRACKER_CARDS.find((item) => item.id === cardId);
  if (!card) return false;
  const anchor = trackerCardBlockAnchor(card);
  return (
    (anchor >= "2026-12-24" && anchor <= "2027-01-31") ||
    (anchor >= "2027-02-01" && anchor <= "2027-03-31")
  );
}

/** White label on tracker tint for blocked cards (15–23 Dec and 24 Dec–end Jan). */
export function trackerTintOverlayMessage(cardId: string): string | null {
  if (INTERACTION_BLOCKED_CARD_IDS.has(cardId)) {
    return TRACKER_TINT_MESSAGE_DEC15_23;
  }
  const card = TRACKER_CARDS.find((item) => item.id === cardId);
  if (!card) return null;
  const anchor = trackerCardBlockAnchor(card);
  if (anchor >= "2026-12-24" && anchor <= "2027-01-31") {
    return TRACKER_TINT_MESSAGE_DEC24_JAN;
  }
  return null;
}

/** February and March 2027 months on the project calendar. */
export function isCalendarMonthInteractionBlocked(year: number, monthIndex: number): boolean {
  return year === 2027 && (monthIndex === 1 || monthIndex === 2);
}

export function calendarMonthInteractionBlockMessage(year: number, monthIndex: number): string | null {
  if (!isCalendarMonthInteractionBlocked(year, monthIndex)) return null;
  return CALENDAR_TINT_MESSAGE_FEB_MAR;
}

export function trackerCardIndex(date?: string): number {
  if (!date) return 0;
  const index = TRACKER_CARDS.findIndex((card) => card.opensFrom.includes(date));
  return index >= 0 ? index : 0;
}

function trackerCardOpensFrom(cardId: string): string {
  return TRACKER_CARDS.find((card) => card.id === cardId)?.opensFrom[0] ?? "";
}

/** Header title for the tracker view, based on which phase the active card belongs to. */
export function trackerHeadingForCard(cardId: string): string {
  const iso = trackerCardOpensFrom(cardId);
  if (iso >= "2026-12-15" && iso <= "2026-12-23") {
    return "Project Tracker (Client Discussion)";
  }
  if (iso === "2026-12-24" || iso === "2026-12-25") {
    return "Project Tracker (Technical Design)";
  }
  if (iso >= "2026-12-31" && iso <= "2027-01-08") {
    return "Project Tracker (Implementation Phase 1)";
  }
  if (iso >= "2027-01-10" && iso <= "2027-01-28") {
    return "Project Tracker (Implementation Phase 2)";
  }
  return "Project Tracker";
}

/** Date that opens the newest card with finished tasks, or that the client has approved or finished. */
export function latestFinishedOrApprovedDate(approvedIds: readonly string[]): string {
  const approved = new Set(approvedIds);
  let date = TRACKER_CARDS[0]?.opensFrom[0] ?? "";
  for (const card of TRACKER_CARDS) {
    const tasks = card.taskDates.flatMap((day) => tasksOnDate(day));
    const tasksFinished = tasks.length > 0 && tasks.every((task) => task.status === "finished");
    const marked = card.approved === true || approved.has(card.id);
    if (!tasksFinished && !marked) continue;
    date = card.opensFrom[0] ?? date;
  }
  return date;
}

const CLIENT_CARD_COLOR = "#E31837";

function cardSubmissionColor(card: TrackerCardSpec): string | undefined {
  const dates = card.paintDates ?? card.taskDates;
  for (const date of dates) {
    const paint = paintedDayByIso(date);
    if (!paint) continue;
    return (paint.trackerFill ?? paint.fill).toUpperCase();
  }
  return undefined;
}

/** Important Client Action cards. These show a finished status instead of a percent bar. */
export function isClientActionCard(card: TrackerCardSpec): boolean {
  return cardSubmissionColor(card) === CLIENT_CARD_COLOR;
}

/** Equal weight per tracker card toward 100% (e.g. 22 cards → ~4.545% each). */
export function submissionOverallPercent(approvedIds: readonly string[]): number {
  const approved = new Set(approvedIds);
  const cardCount = TRACKER_CARDS.length;
  if (cardCount === 0) return 0;
  const share = 100 / cardCount;

  let total = 0;
  for (const card of TRACKER_CARDS) {
    const tasks = card.taskDates.flatMap((date) => tasksOnDate(date));
    const isApproved = card.approved === true || approved.has(card.id);
    const complete = tasks.length > 0 && tasks.every((task) => task.status === "finished");
    const client = isClientActionCard(card);

    let weight: number;
    if (client) {
      weight = isApproved ? 1 : 0.2;
    } else if (complete && isApproved) {
      weight = 1;
    } else if (complete) {
      weight = 0.75;
    } else {
      weight = 0.5;
    }
    total += share * weight;
  }
  return Math.round(total);
}

/** Puts `focusIndex` in the middle of the clear cards when a neighbor exists on both sides. */
export function trackerWindowStart(dayCount: number, focusIndex: number, visibleCount = 3): number {
  const focus = focusIndex >= 0 ? focusIndex : 0;
  const count = Math.max(1, visibleCount);
  const maxStart = Math.max(0, dayCount - count);
  const offset = Math.floor((count - 1) / 2);
  return Math.max(0, Math.min(focus - offset, maxStart));
}
