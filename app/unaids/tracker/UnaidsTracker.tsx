"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { UnaidsLogout } from "../LogoutButton";
import {
  APPROVED_FILL,
  GENERAL_SUBMISSION_COLOR,
  TRACKER_CARDS,
  isClientActionCard,
  loadApprovedCards,
  readApprovedIds,
  saveApprovedCard,
  trackerCardBackground,
  isTrackerCardInteractionBlocked,
  trackerTintOverlayMessage,
  trackerCardIndex,
  trackerHeadingForCard,
  trackerWindowStart,
} from "../painted-days";
import { shownTrackerPercent, tasksOnDate, type TaskStatus, type TaskType, type UnaidsTask } from "./tracker-data";
import "./tracker.css";

type TrackerDay = {
  date: string;
  label: string;
  tasks: UnaidsTask[];
  percent: number;
  complete: boolean;
  approved: boolean;
  background: string;
  notice?: string;
  client: boolean;
  interactionBlocked: boolean;
  tintOverlayMessage: string | null;
};

function paintedDays(extraApproved: readonly string[]): TrackerDay[] {
  const extra = new Set(extraApproved);
  return TRACKER_CARDS.map((card) => {
    const tasks = card.taskDates.flatMap((date) => tasksOnDate(date)).map((task) => ({
      ...task,
      granted: Boolean(
        task.approves &&
          (extra.has(task.approves) || TRACKER_CARDS.some((item) => item.id === task.approves && item.approved === true)),
      ),
    }));
    const client = isClientActionCard(card);
    const complete = tasks.length > 0 && tasks.every((task) => task.status === "finished");
    const approved = card.approved === true || extra.has(card.id);
    const percent = shownTrackerPercent(tasks, approved);
    const paintDates = card.paintDates ?? card.taskDates;
    const green = percent === 100 || (client && approved);
    return {
      date: card.id,
      label: card.label,
      tasks,
      percent,
      complete,
      approved,
      background: trackerCardBackground(
        paintDates,
        green ? APPROVED_FILL : undefined,
        green ? undefined : card.gradientBottom,
      ),
      notice: card.notice,
      client,
      interactionBlocked: isTrackerCardInteractionBlocked(card.id),
      tintOverlayMessage: trackerTintOverlayMessage(card.id),
    };
  });
}

function progressFillStyle(percent: number): CSSProperties {
  if (percent >= 100) return { backgroundColor: APPROVED_FILL };
  if (percent >= 95) {
    return {
      background: `linear-gradient(90deg, ${APPROVED_FILL} 0%, ${APPROVED_FILL} 95%, ${GENERAL_SUBMISSION_COLOR} 95%, ${GENERAL_SUBMISSION_COLOR} 100%)`,
    };
  }
  const amount = Math.min(94, Math.max(0, percent)) / 94;
  const mix = (from: number, to: number) => Math.round(from + (to - from) * amount);
  return {
    backgroundColor: `rgb(${mix(255, 154)}, ${mix(237, 198)}, ${mix(147, 68)})`,
  };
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

const MONTH_INITIAL: Record<number, string> = {
  12: "d",
  1: "j",
  2: "f",
  3: "m",
};

/** Button id: month initial, day, then the task's top-to-bottom number. `d151` is 15 Dec, first task. */
function taskResourceId(date: string, position: number): string {
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  return `${MONTH_INITIAL[month] ?? "x"}${day}${position}`;
}

type OpenPdf = {
  id: string;
  title: string;
};

function TaskMark({ mark }: { mark: "tick" | "drive" }) {
  if (mark === "tick") {
    return (
      <svg className="unaids-task-mark" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M7.3 12.3 10.6 15.5 16.8 8.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg className="unaids-task-mark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8.4 4.2h7.2L21.2 18.4H2.8L8.4 4.2Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 4.2 8.6 18.4M14.6 11.2 8.6 18.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const DRIVE_FOLDER = "https://drive.google.com/drive/folders/1dIhZ0PtpGECeRlu_qnmIZCUNpxcoJJa8?usp=sharing";

function UploadControl() {
  return (
    <a className="unaids-download unaids-download--active unaids-upload" href={DRIVE_FOLDER} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 16.5V6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M8.2 9.8 12 6l3.8 3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 18.5h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      Upload
    </a>
  );
}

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

function PdfReader({ resource, onClose }: { resource: OpenPdf; onClose: () => void }) {
  const href = `/unaids/resources/pdf/${resource.id}.pdf`;
  const [pages, setPages] = useState<string[]>([]);
  const [message, setMessage] = useState("Opening the report…");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/unaids/pdf.worker.min.mjs";
        const pdf = await pdfjs.getDocument({ url: href }).promise;
        if (cancelled) return;
        const cssWidth = Math.min(Math.max(window.innerWidth, 1280) * 1.5, 2000);
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const rendered: string[] = [];
        for (let number = 1; number <= pdf.numPages; number += 1) {
          const page = await pdf.getPage(number);
          if (cancelled) return;
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: (cssWidth / base.width) * pixelRatio });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          await page.render({ canvas, viewport }).promise;
          if (cancelled) return;
          rendered.push(canvas.toDataURL("image/png"));
        }
        if (!cancelled) {
          setPages(rendered);
          setMessage("");
        }
      } catch {
        if (!cancelled) setMessage("This report could not be opened.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [href]);

  return createPortal(
    <div className="unaids-reader-backdrop" onClick={onClose}>
      <div
        className="unaids-reader"
        role="dialog"
        aria-modal="true"
        aria-label={resource.title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="unaids-reader-bar">
          <a className="unaids-reader-download" href={href} download={`${resource.id}.pdf`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="m7.5 10.5 4.5 4.5 4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Download
          </a>
          <p className="unaids-reader-title">{resource.title}</p>
          <button type="button" className="unaids-reader-close" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="unaids-reader-stage">
          {message ? (
            <article className="unaids-reader-page unaids-reader-page--note">
              <p>{message}</p>
            </article>
          ) : (
            pages.map((src, index) => (
              <article key={`${resource.id}-${index}`} className="unaids-reader-page">
                <img alt={`${resource.title}, page ${index + 1}`} src={src} />
              </article>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function PhotoViewer({ resource, onClose }: { resource: OpenPdf; onClose: () => void }) {
  const href = `/unaids/resources/photo/${resource.id}.png`;
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const viewRef = useRef({ scale: 1, x: 0, y: 0 });
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const [failed, setFailed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<
    | { mode: "pan"; x: number; y: number; ox: number; oy: number }
    | { mode: "pinch"; dist: number; scale: number; ox: number; oy: number; midX: number; midY: number }
    | null
  >(null);

  function place(next: { scale: number; x: number; y: number }) {
    const stage = stageRef.current;
    const image = imageRef.current;
    const scale = Math.min(5, Math.max(1, next.scale));
    let x = next.x;
    let y = next.y;
    if (stage && image && image.offsetWidth > 0) {
      const stageWidth = stage.clientWidth;
      const stageHeight = stage.clientHeight;
      const imageWidth = image.offsetWidth * scale;
      const imageHeight = image.offsetHeight * scale;
      x = imageWidth <= stageWidth ? (stageWidth - imageWidth) / 2 : Math.min(0, Math.max(stageWidth - imageWidth, x));
      y = imageHeight <= stageHeight ? (stageHeight - imageHeight) / 2 : Math.min(0, Math.max(stageHeight - imageHeight, y));
    }
    const placed = { scale, x, y };
    viewRef.current = placed;
    setView(placed);
  }

  function zoomAt(clientX: number, clientY: number, nextScale: number) {
    const stage = stageRef.current;
    if (!stage) return;
    const current = viewRef.current;
    const scale = Math.min(5, Math.max(1, nextScale));
    const rect = stage.getBoundingClientRect();
    const pointX = clientX - rect.left;
    const pointY = clientY - rect.top;
    const ratio = scale / current.scale;
    place({
      scale,
      x: pointX - (pointX - current.x) * ratio,
      y: pointY - (pointY - current.y) * ratio,
    });
  }

  function centerPhoto() {
    const stage = stageRef.current;
    const image = imageRef.current;
    if (!stage || !image) return;
    place({
      scale: 1,
      x: (stage.clientWidth - image.offsetWidth) / 2,
      y: (stage.clientHeight - image.offsetHeight) / 2,
    });
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || failed) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
      zoomAt(event.clientX, event.clientY, viewRef.current.scale * factor);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [failed]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Some browsers refuse capture until the pointer is active.
    }
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointers.current.values()];
    if (points.length >= 2) {
      const [first, second] = points;
      gesture.current = {
        mode: "pinch",
        dist: Math.hypot(second.x - first.x, second.y - first.y),
        scale: viewRef.current.scale,
        ox: viewRef.current.x,
        oy: viewRef.current.y,
        midX: (first.x + second.x) / 2,
        midY: (first.y + second.y) / 2,
      };
      setDragging(false);
      return;
    }
    gesture.current = { mode: "pan", x: event.clientX, y: event.clientY, ox: viewRef.current.x, oy: viewRef.current.y };
    setDragging(true);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId) || !gesture.current) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointers.current.values()];
    const stage = stageRef.current;
    if (points.length >= 2 && gesture.current.mode === "pinch" && stage) {
      const [first, second] = points;
      const dist = Math.hypot(second.x - first.x, second.y - first.y) || gesture.current.dist;
      const midX = (first.x + second.x) / 2;
      const midY = (first.y + second.y) / 2;
      const rect = stage.getBoundingClientRect();
      const scale = Math.min(5, Math.max(1, gesture.current.scale * (dist / gesture.current.dist)));
      const ratio = scale / gesture.current.scale;
      const startX = gesture.current.midX - rect.left;
      const startY = gesture.current.midY - rect.top;
      place({
        scale,
        x: midX - rect.left - (startX - gesture.current.ox) * ratio,
        y: midY - rect.top - (startY - gesture.current.oy) * ratio,
      });
      return;
    }
    if (gesture.current.mode === "pan") {
      place({
        scale: viewRef.current.scale,
        x: gesture.current.ox + event.clientX - gesture.current.x,
        y: gesture.current.oy + event.clientY - gesture.current.y,
      });
    }
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    const points = [...pointers.current.values()];
    if (points.length === 1) {
      gesture.current = { mode: "pan", x: points[0].x, y: points[0].y, ox: viewRef.current.x, oy: viewRef.current.y };
      setDragging(true);
      return;
    }
    gesture.current = null;
    setDragging(false);
  }

  return createPortal(
    <div className="unaids-reader-backdrop" onClick={onClose}>
      <div
        className="unaids-reader unaids-reader--photo"
        role="dialog"
        aria-modal="true"
        aria-label={resource.title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="unaids-reader-bar">
          <a className="unaids-reader-download" href={href} download={`${resource.id}.png`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="m7.5 10.5 4.5 4.5 4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5 19.5h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Download
          </a>
          <p className="unaids-reader-title">{resource.title}</p>
          <div className="unaids-reader-end">
            <div className="unaids-reader-zoom">
              <button type="button" aria-label="Zoom out" disabled={view.scale <= 1} onClick={() => {
                const stage = stageRef.current;
                if (!stage) return;
                const rect = stage.getBoundingClientRect();
                zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, view.scale / 1.25);
              }}>
                −
              </button>
              <span>{Math.round(view.scale * 100)}%</span>
              <button type="button" aria-label="Zoom in" disabled={view.scale >= 5} onClick={() => {
                const stage = stageRef.current;
                if (!stage) return;
                const rect = stage.getBoundingClientRect();
                zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, view.scale * 1.25);
              }}>
                +
              </button>
            </div>
            <button type="button" className="unaids-reader-close" onClick={onClose}>
              Close
            </button>
          </div>
        </header>
        <div
          className={dragging ? "unaids-photo-stage unaids-photo-stage--dragging" : "unaids-photo-stage"}
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {failed ? (
            <p className="unaids-photo-missing">This design could not be opened.</p>
          ) : (
            <img
              ref={imageRef}
              className="unaids-photo"
              alt={resource.title}
              src={href}
              draggable={false}
              style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
              onLoad={centerPhoto}
              onError={() => setFailed(true)}
            />
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function ResourceControl({
  task,
  resourceId,
  onOpenPdf,
  onOpenPhoto,
}: {
  task: UnaidsTask;
  resourceId: string;
  onOpenPdf: (resource: OpenPdf) => void;
  onOpenPhoto: (resource: OpenPdf) => void;
}) {
  if (task.status !== "finished" && !task.download) {
    return (
      <span id={resourceId} className="unaids-download unaids-download--soon">
        Resource (Avail. Soon)
      </span>
    );
  }
  if (task.type === "Report") {
    return (
      <button
        id={resourceId}
        type="button"
        className="unaids-download unaids-download--active"
        onClick={() => onOpenPdf({ id: resourceId, title: task.name })}
      >
        Resources
      </button>
    );
  }
  if (task.type === "Design") {
    return (
      <button
        id={resourceId}
        type="button"
        className="unaids-download unaids-download--active"
        onClick={() => onOpenPhoto({ id: resourceId, title: task.name })}
      >
        Resources
      </button>
    );
  }
  return (
    <a id={resourceId} className="unaids-download unaids-download--active" href={task.resourceHref} download={task.resourceFileName}>
      Resources
    </a>
  );
}

const DEVELOPER_MAIL = "contact@k-ian.dev";
const APPROVAL_INBOX = "ian.khant.k.work@gmail.com";

/** The live server is challenged by FormSubmit, so the visitor's browser sends the message. */
async function sendTrackerMailFromBrowser(subject: string, message: string): Promise<"ok" | "activation" | "failed"> {
  try {
    const sent = await fetch(`https://formsubmit.co/ajax/${APPROVAL_INBOX}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: subject,
        _template: "box",
        _captcha: "false",
        message,
      }),
    });
    const payload = (await sent.json().catch(() => null)) as { success?: unknown; message?: unknown } | null;
    const reply = typeof payload?.message === "string" ? payload.message : "";
    if (/activation/i.test(reply)) return "activation";
    if (!sent.ok || !payload || (payload.success !== "true" && payload.success !== true)) return "failed";
    return "ok";
  } catch {
    return "failed";
  }
}

function contactDeveloperMailto(label: string): string {
  const subject = encodeURIComponent(`Further changes for ${label}`);
  return `mailto:${DEVELOPER_MAIL}?subject=${subject}`;
}

const MEET_NEW = "https://teams.microsoft.com/l/meeting/new";

function CreateMeeting() {
  return (
    <a className="unaids-meet" href={MEET_NEW} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="m14.5 10.2 5.7-2.8v9.2l-5.7-2.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Create Meeting
    </a>
  );
}

function MandatoryIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4.2v10.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="18.6" r="1.05" fill="currentColor" />
    </svg>
  );
}

function WarningIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5 2.8 20.5h18.4L12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 9.5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="17.2" r="0.9" fill="currentColor" />
    </svg>
  );
}

function BarTick({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M7.3 12.3 10.6 15.5 16.8 8.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InfoIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 11v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="7.6" r="0.9" fill="currentColor" />
    </svg>
  );
}

function FooterButton({
  downloads,
  className,
  label,
  onClick,
  href,
  children,
}: {
  downloads: boolean;
  className: string;
  label: string;
  onClick?: () => void;
  href?: string;
  children: ReactNode;
}) {
  const content = (
    <>
      {children}
      {label}
    </>
  );
  if (href) {
    return (
      <a className={className} href={href}>
        {content}
      </a>
    );
  }
  if (downloads) {
    return (
      <button type="button" className={className} onClick={onClick}>
        {content}
      </button>
    );
  }
  return <span className={className}>{content}</span>;
}

function useDialogDismiss(onClose: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);
}

const APPROVAL_FINISHED = "Approval Finished";

function ApprovalFinished({ onDone }: { onDone: () => void }) {
  const [typed, setTyped] = useState(0);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (typed >= APPROVAL_FINISHED.length) return;
    const timer = window.setTimeout(() => setTyped((count) => count + 1), 42);
    return () => window.clearTimeout(timer);
  }, [typed]);

  useEffect(() => {
    const timer = window.setTimeout(() => onDoneRef.current(), 5000);
    return () => window.clearTimeout(timer);
  }, []);

  return createPortal(
    <div className="unaids-loading-backdrop">
      <div className="unaids-loading-card" role="status" aria-label={APPROVAL_FINISHED}>
        <svg className="unaids-finished-mark" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M7.1 12.4 10.4 15.6 16.9 8.7" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="unaids-sr">{APPROVAL_FINISHED}</p>
        <p className="unaids-loading-text" aria-hidden="true">
          {APPROVAL_FINISHED.slice(0, typed)}
        </p>
      </div>
    </div>,
    document.body,
  );
}

const SENDING_LINES = [
  "Analysing Tasks...",
  "Backing Up Data...",
  "Sending Approval Email...",
  "Do not close this window...",
];

function SendingLoading() {
  const [lineIndex, setLineIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const line = SENDING_LINES[lineIndex] ?? "";

  useEffect(() => {
    if (typed < line.length) {
      const timer = window.setTimeout(() => setTyped((count) => count + 1), 42);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setLineIndex((index) => (index + 1) % SENDING_LINES.length);
      setTyped(0);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [line, typed]);

  return createPortal(
    <div className="unaids-loading-backdrop">
      <div className="unaids-loading-card" role="status" aria-label={line}>
        <span className="unaids-loading-spin" aria-hidden="true" />
        <p className="unaids-sr">{line}</p>
        <p className="unaids-loading-text unaids-loading-status" aria-hidden="true">
          {line.slice(0, typed)}
        </p>
      </div>
    </div>,
    document.body,
  );
}

function FeedbackPanel({
  day,
  onClose,
  onApproved,
  onRecorded,
}: {
  day: TrackerDay;
  onClose: () => void;
  onApproved: () => void;
  onRecorded: () => void;
}) {
  const [sending, setSending] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const sendingLock = useRef(false);
  const fields = day.tasks.map((task, index) => ({
    id: taskResourceId(task.date, index + 1),
    title: task.name.split("\n").join(" "),
  }));

  function closePanel() {
    if (sending || finished) return;
    onClose();
  }

  useDialogDismiss(closePanel);

  async function postMail(path: string, subject: string, message: string, body: unknown, failure: string) {
    if (sendingLock.current) return;
    sendingLock.current = true;
    setSending(true);
    setError("");
    try {
      const mailed = await sendTrackerMailFromBrowser(subject, message);
      if (mailed === "activation") {
        setError("Open the activation email sent to ian.khant.k.work@gmail.com, then try again.");
        sendingLock.current = false;
        setSending(false);
        return;
      }
      if (mailed !== "ok") throw new Error("send failed");
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error("save failed");
      onRecorded();
      sendingLock.current = false;
      setSending(false);
      setFinished(true);
    } catch {
      setError(failure);
      sendingLock.current = false;
      setSending(false);
    }
  }

  function approveAll() {
    const sentence = `"${day.label}" is approved by client.`;
    void postMail("/unaids/approve", sentence, sentence, { label: day.label }, "The approval email could not be sent. Try again.");
  }

  function sendFeedback() {
    const feedback = fields.map((field) => notes[field.id] ?? "");
    const message = fields
      .map((field, index) => {
        const note = feedback[index].trim();
        return note ? `${field.title}:\n${note}` : `${field.title}:`;
      })
      .join("\n\n");
    void postMail(
      "/unaids/feedback",
      `Feedback for ${day.label}`,
      message,
      { label: day.label, feedback },
      "The feedback email could not be sent. Try again.",
    );
  }

  return createPortal(
    <div className="unaids-reader-backdrop" onClick={closePanel}>
      <div
        className="unaids-reader unaids-feedback"
        role="dialog"
        aria-modal="true"
        aria-label={`Feedback for ${day.label}`}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="unaids-reader-bar">
          <span />
          <p className="unaids-reader-title">{day.label}</p>
          <button type="button" className="unaids-reader-close" onClick={closePanel} disabled={sending || finished}>
            Close
          </button>
        </header>
        <div className="unaids-feedback-body">
          <button type="button" className="unaids-feedback-approved" onClick={approveAll} disabled={sending || finished}>
            {sending ? "Sending..." : "Approve All"}
          </button>
          {error ? <p className="unaids-feedback-error">{error}</p> : null}
          {finished ? <ApprovalFinished onDone={onApproved} /> : null}
          {sending ? <SendingLoading /> : null}
          <div className="unaids-feedback-form">
            {fields.map((field) => (
              <label key={field.id} className="unaids-feedback-field" htmlFor={field.id}>
                <span>{field.title}:</span>
                <textarea
                  id={field.id}
                  name={field.id}
                  rows={3}
                  placeholder="Write feedback or leave blank for approval"
                  value={notes[field.id] ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    setNotes((current) => ({ ...current, [field.id]: value }));
                  }}
                />
              </label>
            ))}
          </div>
          <button type="button" className="unaids-feedback-send" onClick={sendFeedback} disabled={sending || finished}>
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function approvalsReady(day: TrackerDay): boolean {
  return day.tasks.filter((task) => task.approves).every((task) => task.granted);
}

function FinishBlocked({ onClose }: { onClose: () => void }) {
  useDialogDismiss(onClose);

  return createPortal(
    <div className="unaids-reader-backdrop" onClick={onClose}>
      <div
        className="unaids-confirm unaids-confirm--note"
        role="dialog"
        aria-modal="true"
        aria-label="You need to review and approve previous tasks"
        onClick={(event) => event.stopPropagation()}
      >
        <p>You need to review and approve previous tasks</p>
      </div>
    </div>,
    document.body,
  );
}

function FinishConfirm({
  day,
  onClose,
  onRecorded,
}: {
  day: TrackerDay;
  onClose: () => void;
  onRecorded: () => void;
}) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const sendingLock = useRef(false);

  function closePanel() {
    if (sending) return;
    onClose();
  }

  useDialogDismiss(closePanel);

  async function confirmFinish() {
    if (sendingLock.current) return;
    sendingLock.current = true;
    setSending(true);
    setError("");
    const sentence = `Client "${day.label}" Tasks Are Finished`;
    try {
      const mailed = await sendTrackerMailFromBrowser(sentence, sentence);
      if (mailed === "activation") {
        setError("Open the activation email sent to ian.khant.k.work@gmail.com, then try again.");
        sendingLock.current = false;
        setSending(false);
        return;
      }
      if (mailed !== "ok") throw new Error("send failed");
      const response = await fetch("/unaids/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: day.label }),
      });
      if (!response.ok) throw new Error("save failed");
      onRecorded();
      sendingLock.current = false;
      setSending(false);
      onClose();
    } catch {
      setError("The finish email could not be sent. Try again.");
      sendingLock.current = false;
      setSending(false);
    }
  }

  return createPortal(
    <div className="unaids-reader-backdrop" onClick={closePanel}>
      <div
        className="unaids-confirm"
        role="dialog"
        aria-modal="true"
        aria-label="Finishing This Tracker?"
        onClick={(event) => event.stopPropagation()}
      >
        <p>Finishing This Tracker?</p>
        {error ? <p className="unaids-confirm-error">{error}</p> : null}
        <div className="unaids-confirm-actions">
          <button type="button" className="unaids-confirm-yes" onClick={confirmFinish} disabled={sending}>
            {sending ? "Sending..." : "Yes"}
          </button>
          <button type="button" className="unaids-confirm-cancel" onClick={closePanel} disabled={sending}>
            Cancel
          </button>
        </div>
        {sending ? <SendingLoading /> : null}
      </div>
    </div>,
    document.body,
  );
}

function DayBody({
  day,
  downloads,
  onOpenPdf,
  onOpenPhoto,
  onOpenFeedback,
  onOpenFinish,
  onFinishBlocked,
}: {
  day: TrackerDay;
  downloads: boolean;
  onOpenPdf: (resource: OpenPdf) => void;
  onOpenPhoto: (resource: OpenPdf) => void;
  onOpenFeedback: (day: TrackerDay) => void;
  onOpenFinish: (day: TrackerDay) => void;
  onFinishBlocked: () => void;
}) {
  const clientDone = day.client && day.approved;
  return (
    <>
      <div className="unaids-day-head">
        <DateChip label={day.label} />
      </div>
      {day.client ? (
        <p className={clientDone ? "unaids-finished unaids-finished--done" : "unaids-finished"}>
          {clientDone ? <BarTick className="unaids-bar-icon" /> : <WarningIcon className="unaids-bar-icon" />}
          {clientDone ? "Finished" : "Client Action Needed"}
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
              style={{ width: `${day.percent}%`, ...progressFillStyle(day.percent) }}
            />
            {day.complete && !day.approved ? (
              <span className="unaids-progress-note">
                <WarningIcon className="unaids-bar-icon" />
                Client Approval Needed
              </span>
            ) : null}
          </div>
        </div>
      )}
      {day.tasks.length === 0 ? (
        <p className="unaids-empty">No tasks on this day.</p>
      ) : (
        <ul className="unaids-tasks">
          {day.tasks.map((task, index) => {
            const taskGreen = clientDone || task.granted;
            const taskStatus = clientDone ? "finished" : task.status;
            return task.plain ? (
              <li
                key={task.id}
                className={taskGreen ? "unaids-task unaids-task--plain unaids-task--granted" : "unaids-task unaids-task--plain"}
                style={{ "--unaids-status": taskGreen ? APPROVED_FILL : STATUS_COLOR[task.status] } as CSSProperties}
              >
                <h3 className={task.mark ? "unaids-task-name unaids-task-name--mark" : "unaids-task-name"}>
                  {task.mark ? <TaskMark mark={task.mark} /> : null}
                  <span className="unaids-task-name-lines">
                    {task.name.split("\n").map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </span>
                </h3>
                {task.points?.length ? (
                  <ul className="unaids-task-points">
                    {task.points.map((point) => (
                      <li key={point}>
                        <MandatoryIcon className="unaids-task-point-icon" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {task.upload ? <UploadControl /> : null}
                {task.meet ? <CreateMeeting /> : null}
              </li>
            ) : (
            <li
              key={task.id}
              className={taskGreen ? "unaids-task unaids-task--granted" : "unaids-task"}
              style={{ "--unaids-status": taskGreen ? APPROVED_FILL : STATUS_COLOR[task.status] } as CSSProperties}
            >
              <h3 className="unaids-task-name">{task.name}</h3>
              <span className="unaids-task-status">
                <span className="unaids-status-dot" style={{ backgroundColor: taskGreen ? APPROVED_FILL : STATUS_COLOR[task.status] }} aria-hidden="true" />
                {STATUS_LABEL[taskStatus]}
              </span>
              <span className="unaids-task-type">
                <TypeIcon type={task.type} />
                {task.type}
              </span>
              {task.upload ? (
                <UploadControl />
              ) : (
                <ResourceControl task={task} resourceId={taskResourceId(task.date, index + 1)} onOpenPdf={onOpenPdf} onOpenPhoto={onOpenPhoto} />
              )}
              </li>
            );
          })}
        </ul>
      )}
      {day.client && !day.approved ? (
        <div className="unaids-day-footer">
          <FooterButton
            downloads={downloads}
            className="unaids-footer-button unaids-footer-button--feedback"
            label="Finish"
            onClick={() => (approvalsReady(day) ? onOpenFinish(day) : onFinishBlocked())}
          >
            <BarTick className="unaids-footer-icon" />
          </FooterButton>
        </div>
      ) : null}
      {day.complete && !day.client ? (
        <div className="unaids-day-footer">
          <FooterButton
            downloads={downloads}
            className={
              day.approved
                ? "unaids-footer-button unaids-footer-button--contact"
                : "unaids-footer-button unaids-footer-button--feedback"
            }
            label={day.approved ? "Contact" : "Feedback & Approve"}
            href={day.approved ? contactDeveloperMailto(day.label) : undefined}
            onClick={day.approved ? undefined : () => onOpenFeedback(day)}
          >
            <svg className="unaids-footer-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6.5h16v11H4v-11Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="m4.5 7 7.5 6 7.5-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </FooterButton>
          {day.approved ? (
            <p className="unaids-contact-note">
              <InfoIcon className="unaids-note-icon" />
              <span>Contact developer for furthur changes.</span>
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

/** Month over the day, with no year. Upper cell is DEC, JAN, FEB, or MAR. */
function DateChip({ label }: { label: string }) {
  const date = sideDateParts(label);
  const wide = date.day.length > 2;
  return (
    <h2 className={wide ? "unaids-date-chip unaids-date-chip--wide" : "unaids-date-chip"}>
      <span className="unaids-date-chip-month">{date.month}</span>
      <span className="unaids-date-chip-day">{date.day}</span>
    </h2>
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
  const [approvedIds, setApprovedIds] = useState<string[]>([]);
  const days = useMemo(() => paintedDays(approvedIds), [approvedIds]);
  const focusIndex = trackerCardIndex(initialDate);
  const compact = useCompactTracker();
  const visibleCount = compact ? 1 : 3;
  const [start, setStart] = useState(() => trackerWindowStart(days.length, focusIndex, 3));
  const swipe = useRef({ x: 0, y: 0, swiped: false });
  const [pdf, setPdf] = useState<OpenPdf | null>(null);
  const [photo, setPhoto] = useState<OpenPdf | null>(null);
  const [feedback, setFeedback] = useState<TrackerDay | null>(null);
  const [finish, setFinish] = useState<TrackerDay | null>(null);
  const [finishBlocked, setFinishBlocked] = useState(false);

  useEffect(() => {
    let active = true;
    loadApprovedCards().then((ids) => {
      if (active) setApprovedIds(ids);
    });
    return () => {
      active = false;
    };
  }, []);

  function recordApproved(id: string) {
    saveApprovedCard(id);
    setApprovedIds(readApprovedIds());
  }

  useEffect(() => {
    setStart(trackerWindowStart(days.length, focusIndex, visibleCount));
  }, [days.length, focusIndex, visibleCount]);
  const maxStart = Math.max(0, days.length - visibleCount);
  const previous = start > 0 ? days[start - 1] : null;
  const visible = days.slice(start, start + visibleCount);
  const activeDay = visible[visibleCount === 3 ? 1 : 0];
  const trackerHeading = trackerHeadingForCard(activeDay?.date ?? TRACKER_CARDS[0]?.id ?? "");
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
      <UnaidsLogout />
      <div className="unaids-frame">
        <header className="unaids-header">
          <a className="unaids-back" href="/unaids/calendar">
            Back to Calendar
          </a>
          <h1 className="unaids-title">{trackerHeading}</h1>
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
                className={[
                  "unaids-day",
                  !compact && visible.length === 3 && index === 1 ? "unaids-day--active" : "",
                  day.interactionBlocked ? "unaids-day--interaction-blocked" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{ background: day.background }}
              >
                {day.interactionBlocked ? (
                  <div
                    className={
                      day.tintOverlayMessage ? "unaids-day-blocker unaids-day-blocker--labeled" : "unaids-day-blocker"
                    }
                    role={day.tintOverlayMessage ? "status" : undefined}
                    aria-hidden={day.tintOverlayMessage ? undefined : true}
                  >
                    {day.tintOverlayMessage ? (
                      <div className="unaids-day-blocker-label">
                        <WarningIcon className="unaids-day-blocker-icon" />
                        <p>{day.tintOverlayMessage}</p>
                      </div>
                    ) : null}
                  </div>
                ) : null}
                <DayBody
                  day={day}
                  downloads
                  onOpenPdf={setPdf}
                  onOpenPhoto={setPhoto}
                  onOpenFeedback={setFeedback}
                  onOpenFinish={setFinish}
                  onFinishBlocked={() => setFinishBlocked(true)}
                />
              </article>
            ))}
            {next ? <SideControl label={next.label} direction="next" onClick={showNext} /> : null}
          </div>
        </section>
      </div>
      {pdf ? <PdfReader resource={pdf} onClose={() => setPdf(null)} /> : null}
      {photo ? <PhotoViewer resource={photo} onClose={() => setPhoto(null)} /> : null}
      {feedback ? (
        <FeedbackPanel
          day={feedback}
          onClose={() => setFeedback(null)}
          onApproved={() => setFeedback(null)}
          onRecorded={() => recordApproved(feedback.date)}
        />
      ) : null}
      {finish ? (
        <FinishConfirm
          day={finish}
          onClose={() => setFinish(null)}
          onRecorded={() => recordApproved(finish.date)}
        />
      ) : null}
      {finishBlocked ? <FinishBlocked onClose={() => setFinishBlocked(false)} /> : null}
    </main>
  );
}
