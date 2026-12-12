import type { Metadata } from "next";
import { UnaidsCalendar } from "./UnaidsCalendar";
import "../tracker/tracker.css";

export const metadata: Metadata = {
  title: "UNAIDS Calendar",
};

export default function UnaidsCalendarPage() {
  return <UnaidsCalendar />;
}
