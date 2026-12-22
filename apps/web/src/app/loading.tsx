import { StatusPanel } from "@/components/feedback/status-panel";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <StatusPanel
        tone="loading"
        title="Preparing Swiggy Campus"
        description="Loading workspace layout and campus configuration."
      />
    </div>
  );
}
