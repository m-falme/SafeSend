import Skeleton from "./Skeleton";

/** Shown while a lazy route's JavaScript is downloading. */
function PageFallback() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12" role="status" aria-live="polite" aria-label="Loading page">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="mt-4 h-9 w-2/3" />
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-5/6" />
      <div className="mt-10 space-y-3">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export default PageFallback;
