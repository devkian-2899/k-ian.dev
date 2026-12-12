export type TaskStatus = "not-started" | "wip" | "finished";
export type TaskType = "Document" | "Coding" | "Design" | "Report" | "Report & Data Backup" | "Data Administration" | "Testing" | "Deploy";

export type UnaidsTask = {
  id: string;
  /** Calendar day, `YYYY-MM-DD`. */
  date: string;
  name: string;
  type: TaskType;
  resourceHref: string;
  resourceFileName: string;
  status: TaskStatus;
  /** Show the download control even when the task is not started. */
  download?: boolean;
  /** Title and one action only. Status and type stay in the data and are not shown. */
  plain?: boolean;
  /** Mark shown beside a plain task title. */
  mark?: "tick" | "drive";
  /** Yellow upload control beside a plain task title. */
  upload?: boolean;
  /** Warning-sign lines shown under a plain task title. */
  points?: string[];
  /** Full-width control that opens a new Microsoft Teams meeting on the user's device. */
  meet?: boolean;
  /** Tracker card that turns this approval task green once the client approves it. */
  approves?: string;
  /** Set while rendering when `approves` is an approved tracker. */
  granted?: boolean;
};

const RESOURCE = {
  resourceHref: "/unaids/sample-resource.txt",
  resourceFileName: "sample-resource.txt",
};

/** Task rows for the tracker. Day percent counts tasks with status `finished`. */
export const UNAIDS_TASKS: UnaidsTask[] = [
  {
    id: "2026-12-15-b",
    date: "2026-12-15",
    name: "Workplan and Timeline",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-15-a",
    date: "2026-12-15",
    name: "Issue Logs (Old)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-15-d",
    date: "2026-12-15",
    name: "Issue Log (New)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-16-b",
    date: "2026-12-16",
    name: "Approval for 15.Dec Track",
    type: "Document",
    status: "not-started",
    plain: true,
    mark: "tick",
    approves: "2026-12-15",
    ...RESOURCE,
  },
  {
    id: "2026-12-16-a",
    date: "2026-12-16",
    name: "Share all the previous resources here.",
    type: "Document",
    status: "not-started",
    plain: true,
    mark: "drive",
    upload: true,
    ...RESOURCE,
  },
  {
    id: "2026-12-17-d",
    date: "2026-12-17",
    name: "Technical Analysis Report",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-17-e",
    date: "2026-12-17",
    name: "Software Requirements Specification (SRS)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-17-f",
    date: "2026-12-17",
    name: "Feasibility & Risk Assessment",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-17-g",
    date: "2026-12-17",
    name: "System Architecture Design",
    type: "Design",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-e",
    date: "2026-12-20",
    name: "Content Model Sheet",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-c",
    date: "2026-12-20",
    name: "Wireframe",
    type: "Design",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-a",
    date: "2026-12-20",
    name: "Sitemap",
    type: "Design",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-b",
    date: "2026-12-20",
    name: "Userflow Diagram",
    type: "Design",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-d",
    date: "2026-12-20",
    name: "Information Architecture",
    type: "Design",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-23-a",
    date: "2026-12-23",
    name: "Approval for 17.Dec Track",
    type: "Document",
    status: "not-started",
    plain: true,
    mark: "tick",
    approves: "2026-12-17",
    ...RESOURCE,
  },
  {
    id: "2026-12-23-b",
    date: "2026-12-23",
    name: "Approval for 20.Dec Track",
    type: "Document",
    status: "not-started",
    plain: true,
    mark: "tick",
    approves: "2026-12-20",
    points: ["Content Model Sheet", "Wireframe"],
    ...RESOURCE,
  },
  {
    id: "2026-12-23-c",
    date: "2026-12-23",
    name: "Client-Developer Meeting (Optional)",
    type: "Document",
    status: "not-started",
    plain: true,
    meet: true,
    ...RESOURCE,
  },
  {
    id: "2026-12-24-a",
    date: "2026-12-24",
    name: "Entity-Relationship Diagram (ERD)",
    type: "Design",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-24-b",
    date: "2026-12-24",
    name: "Database Design Document (DDD)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-24-c",
    date: "2026-12-24",
    name: "Class Diagram",
    type: "Design",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-24-d",
    date: "2026-12-24",
    name: "Object-Oriented Design Document (OODD)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-24-e",
    date: "2026-12-24",
    name: "API Specification Report",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-25-a",
    date: "2026-12-25",
    name: "Weekly Report & Backup",
    type: "Report & Data Backup",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-31-a",
    date: "2026-12-31",
    name: "Database Implementation",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-31-b",
    date: "2026-12-31",
    name: "Apply Wireframe (UI)",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-31-c",
    date: "2026-12-31",
    name: "Manual Data Input (Static Data)",
    type: "Data Administration",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-31-d",
    date: "2026-12-31",
    name: "System Testing (1)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-01-a",
    date: "2027-01-01",
    name: "Monthly Report (Dec)",
    type: "Report & Data Backup",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-03-a",
    date: "2027-01-03",
    name: "Unit Testing (1)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-03-b",
    date: "2027-01-03",
    name: "Integration Testing (1)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-03-c",
    date: "2027-01-03",
    name: "Testing Phase (1) Report",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-03-d",
    date: "2027-01-03",
    name: "Auth & Admin Panel",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-03-e",
    date: "2027-01-03",
    name: "Major Data Management Function",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-03-f",
    date: "2027-01-03",
    name: "Adding All Dynamic Data On Demo Server",
    type: "Data Administration",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-04-a",
    date: "2027-01-04",
    name: "Client Testing For UI and Static Data",
    type: "Testing",
    status: "not-started",
    download: true,
    ...RESOURCE,
  },
  {
    id: "2027-01-10-a",
    date: "2027-01-10",
    name: "Searching Function",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-10-b",
    date: "2027-01-10",
    name: "Sorting Function",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-10-c",
    date: "2027-01-10",
    name: "Launch Searching & Sorting In Demo",
    type: "Deploy",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-11-a",
    date: "2027-01-11",
    name: "Client Testing For Searching & Sorting",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-12-a",
    date: "2027-01-12",
    name: "Final Smoke/Built Testing",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-12-b",
    date: "2027-01-12",
    name: "Final Functional Testing",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-12-c",
    date: "2027-01-12",
    name: "Final Unit Testing",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-12-d",
    date: "2027-01-12",
    name: "Final Integration Testing",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-12-e",
    date: "2027-01-12",
    name: "Final Testing Report v.1.1",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-13-a",
    date: "2027-01-13",
    name: "Final System Testing",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-13-b",
    date: "2027-01-13",
    name: "Final Testing Report v.1.2",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-14-a",
    date: "2027-01-14",
    name: "Final Data & Migration Testing",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-14-b",
    date: "2027-01-14",
    name: "Final Operational & Security Testing",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-14-c",
    date: "2027-01-14",
    name: "Final Testing Report v.1.3",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-14-d",
    date: "2027-01-14",
    name: "PHASE 1 DEMO DEPLOYMENT",
    type: "Deploy",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-15-a",
    date: "2027-01-15",
    name: "Weekly Report & Backup",
    type: "Report & Data Backup",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-15-b",
    date: "2027-01-15",
    name: "If Possible Need Client-Developer Meeting",
    type: "Document",
    status: "not-started",
    plain: true,
    ...RESOURCE,
  },
];

export function tasksOnDate(date: string): UnaidsTask[] {
  return UNAIDS_TASKS.filter((task) => task.date === date);
}

/** Share of that day's tasks marked finished, from 0 to 100. */
export function finishedPercent(tasks: UnaidsTask[]): number {
  if (tasks.length === 0) return 0;
  const done = tasks.filter((task) => task.status === "finished").length;
  return Math.round((done / tasks.length) * 100);
}

/** The percent drawn on a tracker card. A finished card stays at 99 until the client approves it. */
export function shownTrackerPercent(tasks: UnaidsTask[], approved: boolean): number {
  const complete = tasks.length > 0 && tasks.every((task) => task.status === "finished");
  if (!complete) return finishedPercent(tasks);
  return approved ? 100 : 99;
}
