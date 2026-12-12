"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CLIENT_TASK_COLOR, TRACKER_CARDS, trackerCardBackground, trackerCardIndex, trackerWindowStart } from "../painted-days";
import { finishedPercent, tasksOnDate, type TaskStatus, type TaskType, type UnaidsTask } from "./tracker-data";
import "./tracker.css";

type TrackerDay = {
  date: string;
  label: string;
  tasks: UnaidsTask[];
  percent: number;
  background: string;
  notice?: string;
};

function paintedDays(): TrackerDay[] {
  return TRACKER_CARDS.map((card) => {
    const tasks = card.taskDates.flatMap((date) => tasksOnDate(date));
    const percent = finishedPercent(tasks);
    const paintDates = card.paintDates ?? card.taskDates;
    return {
      date: card.id,
      label: card.label,
      tasks,
      percent,
      background: trackerCardBackground(
        paintDates,
        percent === 100 ? CLIENT_TASK_COLOR : undefined,
        percent === 100 ? undefined : card.gradientBottom,
      ),
      notice: card.notice,
    };
  });
}

/** 0% stays pale. 100% is green. */
function progressColor(percent: number): string {
  const amount = Math.min(100, Math.max(0, percent)) / 100;
  const red = Math.round(220 + (22 - 220) * amount);
  const green = Math.round(242 + (163 - 242) * amount);
  const blue = Math.round(228 + (74 - 228) * amount);
  return `rgb(${red}, ${green}, ${blue})`;
}

const STATUS_LABEL: Record<TaskStatus, string> = {
  "not-started": "Not Started",
  wip: "WIP",
  finished: "Finished",
};

const STATUS_COLOR: Record<TaskStatus, string> = {
  "not-started": "#E31837",
  wip: "#EAB308",
  finished: "#16A34A",
};

function TypeIcon({ type }: { type: TaskType }) {
  if (type === "Coding") {
    return (
      <svg className="unaids-task-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 7.5 4.5 12 9 16.5M15 7.5 19.5 12 15 16.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "Report") {
    return (
      <svg className="unaids-task-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 3.5h7.2L19 8.3V20a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7.5 3.5H7Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M14 3.5V8h4.5M9 13h6M9 16.5h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "Report & Data Backup") {
    return (
      <svg className="unaids-task-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5.5 3.8h6.4L16 8v7.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M11.6 3.8V8H16M7.4 11h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14.2 15.2c2.6 0 4.6.7 4.6 1.55s-2 1.55-4.6 1.55-4.6-.7-4.6-1.55 2-1.55 4.6-1.55Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9.6 16.75v2.5c0 .85 2 1.55 4.6 1.55s4.6-.7 4.6-1.55v-2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  if (type === "Design") {
    return (
      <svg className="unaids-task-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20.2 8.2 19 19.4 7.8a2.2 2.2 0 0 0-3.1-3.1L5.1 15.9 4 20.2Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="m13.8 6.2 4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "Data Administration") {
    return (
      <svg className="unaids-task-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 4c4.2 0 7.5 1.15 7.5 2.6S16.2 9.2 12 9.2 4.5 8.05 4.5 6.6 7.8 4 12 4Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M4.5 6.6v5.2c0 1.45 3.3 2.6 7.5 2.6s7.5-1.15 7.5-2.6V6.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M4.5 11.8v5.2c0 1.45 3.3 2.6 7.5 2.6s7.5-1.15 7.5-2.6v-5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (type === "Testing") {
    return (
      <svg className="unaids-task-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 3.5h6M10 3.5v5.2L5.8 16.2A3.2 3.2 0 0 0 8.6 21h6.8a3.2 3.2 0 0 0 2.8-4.8L14 8.7V3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8.2 14.5h7.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "Deploy") {
    return (
      <svg className="unaids-task-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20.5V10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M7.5 14.2 12 9.2l4.5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 20.5h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M7.2 6.2a5.2 5.2 0 0 1 9.6 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className="unaids-task-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 3.5h7.2L19 8.3V20a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7.5 3.5H7Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 3.5V8h4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function FooterButton({
  downloads,
  className,
  label,
  children,
}: {
  downloads: boolean;
  className: string;
  label: string;
  children: ReactNode;
}) {
  const content = (
    <>
      {children}
      {label}
    </>
  );
  if (downloads) {
    return (
      <button type="button" className={className}>
        {content}
      </button>
    );
  }
  return <span className={className}>{content}</span>;
}

function DayBody({ day, downloads }: { day: TrackerDay; downloads: boolean }) {
  return (
    <>
      <h2 className="unaids-day-title">{day.label}</h2>
      {day.notice ? (
        <p className="unaids-attention">
          <svg className="unaids-attention-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3.5 2.8 20.5h18.4L12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M12 9.5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="12" cy="17.2" r="0.9" fill="currentColor" />
          </svg>
          <span>{day.notice}</span>
        </p>
      ) : (
      <div className="unaids-progress">
        <span className="unaids-progress-value">{day.percent}%</span>
        <div
          className="unaids-progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={day.percent}
          aria-label={`${day.label} tasks finished`}
        >
          <div
            className="unaids-progress-fill"
            style={{ width: `${day.percent}%`, backgroundColor: progressColor(day.percent) }}
          />
        </div>
      </div>
      )}
      {day.tasks.length === 0 ? (
        <p className="unaids-empty">No tasks on this day.</p>
      ) : (
        <ul className="unaids-tasks">
          {day.tasks.map((task) =>
            task.plain ? (
              <li key={task.id} className="unaids-task unaids-task--plain" style={{ "--unaids-status": STATUS_COLOR[task.status] } as CSSProperties}>
                <h3 className="unaids-task-name">
                  {task.name.split("\n").map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </h3>
              </li>
            ) : (
            <li key={task.id} className="unaids-task" style={{ "--unaids-status": STATUS_COLOR[task.status] } as CSSProperties}>
              <h3 className="unaids-task-name">{task.name}</h3>
              <span className="unaids-task-status">
                <span className="unaids-status-dot" style={{ backgroundColor: STATUS_COLOR[task.status] }} aria-hidden="true" />
                {STATUS_LABEL[task.status]}
              </span>
              <span className="unaids-task-type">
                <TypeIcon type={task.type} />
                {task.type}
              </span>
              {task.status === "finished" || task.download ? (
                downloads ? (
                  <a className="unaids-download unaids-download--active" href={task.resourceHref} download={task.resourceFileName}>
                    Resources
                  </a>
                ) : (
                  <span className="unaids-download unaids-download--active">Resources</span>
                )
              ) : (
                <span className="unaids-download unaids-download--soon">Resource (Avail. Soon)</span>
              )}
            </li>
            ),
          )}
        </ul>
      )}
      {day.percent === 100 ? (
        <div className="unaids-day-footer">
          <FooterButton downloads={downloads} className="unaids-footer-button unaids-footer-button--approve" label="Approve">
            <svg className="unaids-footer-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5 9.2 17 19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </FooterButton>
          <FooterButton downloads={downloads} className="unaids-footer-button unaids-footer-button--feedback" label="Send Feedback">
            <svg className="unaids-footer-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6.5h16v11H4v-11Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="m4.5 7 7.5 6 7.5-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </FooterButton>
        </div>
      ) : null}
    </>
  );
}

/** Side buttons show the neighboring day and month, without the year. */
function sideDateParts(label: string): { day: string; month: string } {
  const cleaned = label.replace(/\.\d{4}$/, "").replace(" (Client Testing Window)", "");
  const dot = cleaned.lastIndexOf(".");
  if (dot === -1) return { day: cleaned, month: "" };
  return { day: cleaned.slice(0, dot), month: cleaned.slice(dot + 1).toUpperCase() };
}

function SideControl({
  label,
  direction,
  onClick,
}: {
  label: string;
  direction: "previous" | "next";
  onClick: () => void;
}) {
  const date = sideDateParts(label);
  const dateBlock = (
    <span className="unaids-peek-date">
      <span className="unaids-peek-day">{date.day}</span>
      <span className="unaids-peek-month">{date.month}</span>
    </span>
  );
  return (
    <div className={`unaids-peek-slot unaids-peek-slot--${direction}`}>
      <button type="button" className="unaids-day unaids-day--peek" aria-label={`${direction} day ${label}`} onClick={onClick}>
        {dateBlock}
      </button>
      <p className="unaids-peek-note">{dateBlock}</p>
    </div>
  );
}

function useCompactTracker(): boolean {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 800px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return compact;
}

export function UnaidsTracker({ initialDate }: { initialDate?: string }) {
  const days = useMemo(() => paintedDays(), []);
  const focusIndex = trackerCardIndex(initialDate);
  const compact = useCompactTracker();
  const visibleCount = compact ? 1 : 3;
  const [start, setStart] = useState(() => trackerWindowStart(days.length, focusIndex, 3));
  const swipe = useRef({ x: 0, y: 0, swiped: false });

  useEffect(() => {
    setStart(trackerWindowStart(days.length, focusIndex, visibleCount));
  }, [days.length, focusIndex, visibleCount]);
  const maxStart = Math.max(0, days.length - visibleCount);
  const previous = start > 0 ? days[start - 1] : null;
  const visible = days.slice(start, start + visibleCount);
  const next = start + visibleCount < days.length ? days[start + visibleCount] : null;
  const rowClass = [
    "unaids-row",
    compact ? "unaids-row--single" : "",
    previous ? "unaids-row--peek-left" : "",
    next ? "unaids-row--peek-right" : "",
  ]
    .filter(Boolean)
    .join(" ");

  function showPrevious() {
    setStart((current) => Math.max(0, current - 1));
  }

  function showNext() {
    setStart((current) => Math.min(maxStart, current + 1));
  }

  return (
    <main className="unaids-tracker">
      <div className="unaids-frame">
        <header className="unaids-header">
          <a className="unaids-back" href="/unaids/calendar">
            Back to Calendar
          </a>
          <h1 className="unaids-title">UNAIDS Project Tracker</h1>
        </header>

        <div className="unaids-swipe-hint">
          <span className="unaids-swipe-side">
            {previous ? (
              <span className="unaids-peek-date">
                <span className="unaids-peek-day">{sideDateParts(previous.label).day}</span>
                <span className="unaids-peek-month">{sideDateParts(previous.label).month}</span>
              </span>
            ) : null}
          </span>
          <span className="unaids-swipe-text">Swipe left or right to change.</span>
          <span className="unaids-swipe-side">
            {next ? (
              <span className="unaids-peek-date">
                <span className="unaids-peek-day">{sideDateParts(next.label).day}</span>
                <span className="unaids-peek-month">{sideDateParts(next.label).month}</span>
              </span>
            ) : null}
          </span>
        </div>

        <section
          className="unaids-viewport"
          aria-label="Task days"
          onTouchStart={(event) => {
            const touch = event.changedTouches[0];
            swipe.current = { x: touch.clientX, y: touch.clientY, swiped: false };
          }}
          onTouchEnd={(event) => {
            const touch = event.changedTouches[0];
            const dx = touch.clientX - swipe.current.x;
            const dy = touch.clientY - swipe.current.y;
            if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
            swipe.current.swiped = true;
            if (dx < 0) showNext();
            else showPrevious();
          }}
          onClickCapture={(event) => {
            if (!swipe.current.swiped) return;
            event.preventDefault();
            event.stopPropagation();
            swipe.current.swiped = false;
          }}
        >
          <div className={rowClass}>
            {previous ? <SideControl label={previous.label} direction="previous" onClick={showPrevious} /> : null}
            {visible.map((day, index) => (
              <article
                key={day.date}
                className={
                  !compact && visible.length === 3 && index === 1 ? "unaids-day unaids-day--active" : "unaids-day"
                }
                style={{ background: day.background }}
              >
                <DayBody day={day} downloads />
              </article>
            ))}
            {next ? <SideControl label={next.label} direction="next" onClick={showNext} /> : null}
          </div>
        </section>
      </div>
    </main>
  );
}
