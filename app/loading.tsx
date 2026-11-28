/**
 * Root loading state. Kept deliberately neutral (a top progress bar): it is the
 * App Shell boundary for routes with dynamic params, and each of those routes
 * shows its own matching skeleton (detail, person, genre) right after it.
 */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="min-h-[70vh]">
      <div
        className="fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden bg-primary/20"
        aria-hidden="true"
      >
        <div className="h-full w-1/3 animate-loading-bar bg-primary" />
      </div>
    </div>
  );
}
