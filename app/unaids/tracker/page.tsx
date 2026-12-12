import { Suspense } from "react";
import type { Metadata } from "next";
import { UnaidsTracker } from "./UnaidsTracker";

export const metadata: Metadata = {
  title: "UNAIDS Web Project Tracker",
};

async function TrackerFromSearch({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const date = typeof params.date === "string" ? params.date : undefined;
  return <UnaidsTracker initialDate={date} />;
}

export default function UnaidsTrackerPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={null}>
      <TrackerFromSearch searchParams={searchParams} />
    </Suspense>
  );
}
