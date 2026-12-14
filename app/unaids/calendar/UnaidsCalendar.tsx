"use client";

import { useEffect, useMemo, useState } from "react";
import {
  GENERAL_SUBMISSION_COLOR,
  approvedCalendarDates,
  calendarDayPaint,
  latestFinishedOrApprovedDate,
  loadApprovedCards,
  calendarMonthInteractionBlockMessage,
  isCalendarMonthInteractionBlocked,
  paintedIsoDate,
} from "../painted-days";
import { UnaidsLogout } from "../LogoutButton";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const MONTHS = [
  { year: 2026, monthIndex: 11, name: "December 2026", firstDay: 15, lastDay: 31 },
  { year: 2027, monthIndex: 0, name: "January 2027", firstDay: 1, lastDay: 31 },
  { year: 2027, monthIndex: 1, name: "February 2027", firstDay: 1, lastDay: 28 },
  { year: 2027, monthIndex: 2, name: "March 2027", firstDay: 1, lastDay: 31 },
];

function mondayIndex(year: number, monthIndex: number, day: number): number {
  const sunday = new Date(Date.UTC(year, monthIndex, day)).getUTCDay();
  return (sunday + 6) % 7;
}

export function UnaidsCalendar() {
  const [approvedIds, setApprovedIds] = useState<string[]>([]);
  const approvedDates = useMemo(() => approvedCalendarDates(approvedIds), [approvedIds]);
  const overall = 0;
  const trackerDate = useMemo(() => latestFinishedOrApprovedDate(approvedIds), [approvedIds]);

  useEffect(() => {
    let active = true;
    loadApprovedCards().then((ids) => {
      if (active) setApprovedIds(ids);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="unaids-tracker">
      <UnaidsLogout />
      <div className="unaids-frame">
        <header className="unaids-header">
          <span className="unaids-month-label unaids-month-label--lead">15 Dec 2026 – 31 Mar 2027</span>
          <h1 className="unaids-title">Project Calendar</h1>
          <a className="unaids-back unaids-back--end" href={`/unaids/tracker?date=${trackerDate}`}>
            Open Tracker
          </a>
        </header>

        <section className="unaids-overall" aria-label="Overall project">
          <div className="unaids-overall-label">
            <span>Overall Project</span>
            <span>{overall}%</span>
          </div>
          <div
            className="unaids-overall-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={overall}
            aria-label="Overall project progress"
          >
            <div className="unaids-overall-fill" style={{ width: `${overall}%` }} />
          </div>
        </section>

        <div className="unaids-legend" aria-label="Submission types">
          <span className="unaids-legend-item">
            <span className="unaids-legend-swatch" style={{ backgroundColor: GENERAL_SUBMISSION_COLOR }} />
            General Submission
          </span>
          <br className="unaids-legend-break" />
          <span className="unaids-legend-item">
            <span className="unaids-legend-swatch" style={{ backgroundColor: "#0070C0" }} />
            Technical Submission
          </span>
          <br className="unaids-legend-break" />
          <span className="unaids-legend-item">
            <span className="unaids-legend-swatch" style={{ backgroundColor: "#E31837" }} />
            Important Client Action
          </span>
          <br className="unaids-legend-break" />
          <span className="unaids-legend-item">
            <span className="unaids-legend-swatch" style={{ backgroundColor: "#16A34A" }} />
            Completed Submission
          </span>
        </div>

        <section className="unaids-calendar-board" aria-label="Project calendar">
          {MONTHS.map((month) => {
            const lead = mondayIndex(month.year, month.monthIndex, 1);
            const cells: Array<number | null> = [
              ...Array.from({ length: lead }, () => null),
              ...Array.from({ length: month.lastDay }, (_, index) => index + 1),
            ];

            const monthBlocked = isCalendarMonthInteractionBlocked(month.year, month.monthIndex);

            return (
              <article
                key={month.name}
                className={monthBlocked ? "unaids-month-card unaids-month-card--interaction-blocked" : "unaids-month-card"}
              >
                {monthBlocked ? (
                  <div className="unaids-day-blocker" role="status">
                    <p>{calendarMonthInteractionBlockMessage(month.year, month.monthIndex)}</p>
                  </div>
                ) : null}
                <h2>{month.name}</h2>
                <div className="unaids-cal-week">
                  {WEEKDAYS.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>
                <div className="unaids-cal-grid">
                  {cells.map((day, index) => {
                    if (day == null || day < month.firstDay) {
                      return <span key={`${month.name}-blank-${index}`} className="unaids-cal-day unaids-cal-day--empty" />;
                    }

                    const paint = calendarDayPaint(month.year, month.monthIndex, day, approvedDates);
                    if (!paint) {
                      return (
                        <span key={`${month.name}-day-${day}`} className="unaids-cal-day">
                          {day}
                        </span>
                      );
                    }

                    return (
                      <a
                        key={`${month.name}-day-${day}`}
                        className="unaids-cal-day unaids-cal-day--marked"
                        href={`/unaids/tracker?date=${paintedIsoDate(month.year, month.monthIndex, day)}`}
                        style={{
                          backgroundColor: paint.fill,
                          borderColor: paint.border ?? paint.fill,
                          borderWidth: paint.border ? 4 : 1,
                          color: paint.fill === GENERAL_SUBMISSION_COLOR ? "#142033" : "#fff",
                        }}
                      >
                        {day}
                      </a>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
