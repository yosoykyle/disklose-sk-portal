import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "SK Admin Dashboard — diSKlose",
  description:
    "Sangguniang Kabataan governance console for managing disclosures, 10% SK budget utilization, community projects, programs, and youth feedback.",
};

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface font-mono text-xs font-bold tracking-wider text-primary-pink uppercase">
          Loading SK Admin Console…
        </div>
      }
    >
      <AdminDashboardClient />
    </Suspense>
  );
}
