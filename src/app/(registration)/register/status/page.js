import { Suspense } from "react";
import StatusView from "./StatusView";

export const metadata = {
  title: "Registration Status",
  description: "View the real-time status and verification details of your XecTec account registration.",
};

export default function RegistrationStatusPage() {
  return (
    <Suspense fallback={<div className="h-full rounded-3xl border border-line bg-surface animate-pulse" />}>
      <StatusView />
    </Suspense>
  );
}
