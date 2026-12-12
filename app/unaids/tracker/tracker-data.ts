export type TaskStatus = "not-started" | "wip" | "finished";
export type TaskType = "Document" | "Coding" | "Design" | "Report";

export type UnaidsTask = {
  id: string;
  /** Calendar day, `YYYY-MM-DD`. */
  date: string;
  name: string;
  type: TaskType;
  resourceHref: string;
  resourceFileName: string;
  status: TaskStatus;
  /** Title and one action only. Status and type stay in the data and are not shown. */
  plain?: boolean;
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
    id: "2026-12-16-a",
    date: "2026-12-16",
    name: "Deliver Old Source Code And Technical Data",
    type: "Coding",
    status: "not-started",
    plain: true,
    ...RESOURCE,
  },
  {
    id: "2026-12-17-d",
    date: "2026-12-17",
    name: "Technical Analysis Report",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-17-e",
    date: "2026-12-17",
    name: "Software Requirements Specification (SRS)",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-17-f",
    date: "2026-12-17",
    name: "Feasibility & Risk Assessment",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-17-g",
    date: "2026-12-17",
    name: "System Architecture Design",
    type: "Report",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-e",
    date: "2026-12-20",
    name: "Content Model Sheet",
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-c",
    date: "2026-12-20",
    name: "Wireframe",
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-a",
    date: "2026-12-20",
    name: "Sitemap",
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-b",
    date: "2026-12-20",
    name: "Userflow Diagram",
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-20-d",
    date: "2026-12-20",
    name: "Information Architecture",
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-23-a",
    date: "2026-12-23",
    name: "Need Validation & Approval Of Content Model Sheet",
    type: "Design",
    status: "not-started",
    plain: true,
    ...RESOURCE,
  },
  {
    id: "2026-12-23-b",
    date: "2026-12-23",
    name: "Need Validation & Approval Of Wireframe (UI)",
    type: "Design",
    status: "not-started",
    plain: true,
    ...RESOURCE,
  },
  {
    id: "2026-12-23-c",
    date: "2026-12-23",
    name: "If Possible Need Client-Developer Meeting",
    type: "Document",
    status: "not-started",
    plain: true,
    ...RESOURCE,
  },
  {
    id: "2026-12-24-a",
    date: "2026-12-24",
    name: "Entity-Relationship Diagram (ERD)",
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-24-b",
    date: "2026-12-24",
    name: "Database Design Document (DDD)",
    type: "Design",
    status: "not-started",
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
    type: "Design",
    status: "not-started",
    ...RESOURCE,
  },
  {
    id: "2026-12-24-e",
    date: "2026-12-24",
    name: "API Specification Report",
    type: "Design",
    status: "not-started",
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

/** Finished share across these dates. A date that appears twice is counted once. */
export function overallProjectPercent(dates: string[]): number {
  const unique = [...new Set(dates)];
  return finishedPercent(unique.flatMap((date) => tasksOnDate(date)));
}
