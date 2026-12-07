import { Suspense } from "react";
import { DisclosureDetailView } from "@/components/public/DisclosureDetailView";

async function DisclosureDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DisclosureDetailView id={id} />;
}

function DisclosureDetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="surface-bento h-44 animate-pulse rounded-[28px]" />
      <div className="surface-bento h-64 animate-pulse rounded-[28px]" />
    </div>
  );
}

export default function DisclosureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DisclosureDetailSkeleton />}>
      <DisclosureDetailLoader params={params} />
    </Suspense>
  );
}
