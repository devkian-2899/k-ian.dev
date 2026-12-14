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
    id: "2026-12-14-a",
    date: "2026-12-14",
    name: "Workplan & Timeline(Draft)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-15-a",
    date: "2026-12-15",
    name: "Technical Analysis Report",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-15-b",
    date: "2026-12-15",
    name: "Feasibility & Risk Assessment",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-15-c",
    date: "2026-12-15",
    name: "Issue Log (New)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-15-d",
    date: "2026-12-15",
    name: "Workplan & Timeline (v.1)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-16-b",
    date: "2026-12-16",
    name: "Review for 15.Dec Track",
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
    name: "Share all the previous resources",
    type: "Document",
    status: "not-started",
    plain: true,
    mark: "drive",
    upload: true,
    ...RESOURCE,
  },
  {
    id: "2026-12-17-a",
    date: "2026-12-17",
    name: "Issue Log (Old)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-17-b",
    date: "2026-12-17",
    name: "Software Requirements Specification (SRS)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-17-c",
    date: "2026-12-17",
    name: "System Architecture Design",
    type: "Design",
    status: "wip",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-a",
    date: "2026-12-20",
    name: "Content Specification Document (CSD)",
    type: "Report",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-b",
    date: "2026-12-20",
    name: "Content Model Sheet",
    type: "Report",
    status: "wip",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-c",
    date: "2026-12-20",
    name: "Wireframe Design (UI)",
    type: "Design",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-d",
    date: "2026-12-20",
    name: "Sitemap",
    type: "Design",
    status: "finished",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-e",
    date: "2026-12-20",
    name: "Userflow Diagram",
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-f",
    date: "2026-12-20",
    name: "Information Architecture",
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-23-a",
    date: "2026-12-21",
    name: "Client-Developer Meeting (Important)",
    type: "Document",
    status: "not-started",
    plain: true,
    meet: true,
    ...RESOURCE,
  },
  {
    id: "2026-12-23-b",
    date: "2026-12-21",
    name: "Approval for 17.Dec Track",
    type: "Document",
    status: "not-started",
    plain: true,
    mark: "tick",
    approves: "2026-12-17",
    ...RESOURCE,
  },
  {
    id: "2026-12-23-c",
    date: "2026-12-21",
    name: "Approval for 20.Dec Track",
    type: "Document",
    status: "not-started",
    plain: true,
    mark: "tick",
    approves: "2026-12-20",
    points: ["CSD", "Wireframe", "Sitemap"],
    ...RESOURCE,
  },
  {
    id: "2026-12-23-d",
    date: "2026-12-23",
    name: "Workplan & Timeline (Final)",
    type: "Report",
    status: "wip",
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
    status: "wip",
    ...RESOURCE,
  },
  {
    id: "2026-12-24-c",
    date: "2026-12-24",
    name: "Class Diagram",
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-24-d",
    date: "2026-12-24",
    name: "Object-Oriented Design Document (OODD)",
    type: "Report",
    status: "not-started",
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
    name: "Weekly R & B",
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
    name: "UI Implementation",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-31-c",
    date: "2026-12-31",
    name: "Data Input (Static)",
    type: "Data Administration",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-31-d",
    date: "2026-12-31",
    name: "Deploy Demo (IP.1)",
    type: "Deploy",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-01-a",
    date: "2027-01-01",
    name: "Monthly R & B (Dec)",
    type: "Report & Data Backup",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-01-b",
    date: "2027-01-01",
    name: "System Testing (IP.1)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-03-a",
    date: "2027-01-03",
    name: "Auth & Admin Panel",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-03-b",
    date: "2027-01-03",
    name: "Data Mgmt v.1",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-03-c",
    date: "2027-01-03",
    name: "Demo Dynamic Data",
    type: "Data Administration",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-04-a",
    date: "2027-01-04",
    name: "Unit Testing (IP.1)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-04-b",
    date: "2027-01-04",
    name: "Integration Test (IP.1)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-04-c",
    date: "2027-01-04",
    name: "Testing Report (IP.1)",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-05-a",
    date: "2027-01-05",
    name: "Client Testing (IP.1)",
    type: "Testing",
    status: "not-started",
    download: true,
    ...RESOURCE,
  },
  {
    id: "2027-01-06-a",
    date: "2027-01-06",
    name: "Submit Test Result (IP.1)",
    type: "Testing",
    status: "not-started",
    upload: true,
    ...RESOURCE,
  },
  {
    id: "2027-01-08-a",
    date: "2027-01-08",
    name: "Weekly R & B",
    type: "Report & Data Backup",
    status: "not-started",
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
    name: "Deploy Demo (IP.2)",
    type: "Deploy",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-11-a",
    date: "2027-01-11",
    name: "Client Testing (IP.2)",
    type: "Testing",
    status: "not-started",
    download: true,
    ...RESOURCE,
  },
  {
    id: "2027-01-11-b",
    date: "2027-01-11",
    name: "Submit Test Result (IP.2)",
    type: "Testing",
    status: "not-started",
    upload: true,
    ...RESOURCE,
  },
  {
    id: "2027-01-12-a",
    date: "2027-01-12",
    name: "Unit Testing (IP.1+2)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-12-b",
    date: "2027-01-12",
    name: "Integration Test (IP.1+2)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-12-c",
    date: "2027-01-12",
    name: "Smoke/Build Test (IP.1+2)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-12-d",
    date: "2027-01-12",
    name: "Functional Test (IP.1+2)",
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
    id: "2027-01-14-a",
    date: "2027-01-14",
    name: "Data & Migration Test (IP.1+2)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-14-b",
    date: "2027-01-14",
    name: "Operational Testing (IP.1+2)",
    type: "Testing",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-14-c",
    date: "2027-01-14",
    name: "Final Testing Report v.1.2",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-15-a",
    date: "2027-01-15",
    name: "Weekly R & B",
    type: "Report & Data Backup",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-13-a",
    date: "2027-01-13",
    name: "If Possible Need Client-Developer Meeting",
    type: "Document",
    status: "not-started",
    plain: true,
    ...RESOURCE,
  },
  {
    id: "2027-01-16-a",
    date: "2027-01-16",
    name: "Bug Fixing",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2027-01-28-a",
    date: "2027-01-28",
    name: "Admin Panel Functions",
    type: "Coding",
    status: "not-started",
    ...RESOURCE,
  },
];

export function tasksOnDate(date: string): UnaidsTask[] {
  return UNAIDS_TASKS.filter((task) => task.date === date);
}

const TASK_WORK_TOTAL = 95;
const APPROVAL_PERCENT = 5;

function roundTrackerPercent(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Task work toward 95%: finished = full share, WIP = half share, not started = 0. */
export function trackerWorkPercent(tasks: UnaidsTask[]): number {
  if (tasks.length === 0) return 0;
  const share = TASK_WORK_TOTAL / tasks.length;
  let total = 0;
  for (const task of tasks) {
    if (task.status === "finished") total += share;
    else if (task.status === "wip") total += share / 2;
  }
  return roundTrackerPercent(total);
}

/** Share of that day's tasks marked finished, from 0 to 100. */
export function finishedPercent(tasks: UnaidsTask[]): number {
  if (tasks.length === 0) return 0;
  const done = tasks.filter((task) => task.status === "finished").length;
  return Math.round((done / tasks.length) * 100);
}

/** Bar percent: up to 95% from tasks, 95% when complete and awaiting approval, 100% when approved. */
export function shownTrackerPercent(tasks: UnaidsTask[], approved: boolean): number {
  const complete = tasks.length > 0 && tasks.every((task) => task.status === "finished");
  if (complete && approved) return TASK_WORK_TOTAL + APPROVAL_PERCENT;
  if (complete) return TASK_WORK_TOTAL;
  return trackerWorkPercent(tasks);
}
