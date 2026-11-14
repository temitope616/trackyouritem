import { TrackingDetails } from "@/components/tracking-details";

export default async function TrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TrackingDetails trackingId={id.toUpperCase()} />;
}
