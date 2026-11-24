export function EventCardSkeleton() {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-card" aria-hidden="true">
      <div className="flex gap-4">
        <div className="skeleton h-[92px] w-[78px] rounded-2xl" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="skeleton h-5 w-11/12" />
          <div className="skeleton h-5 w-2/3" />
          <div className="skeleton mt-3 h-3.5 w-1/2" />
          <div className="skeleton h-3.5 w-3/4" />
          <div className="skeleton h-3.5 w-2/3" />
        </div>
      </div>
      <div className="skeleton mt-5 h-3.5 w-full" />
      <div className="skeleton mt-2 h-3.5 w-1/2" />
      <div className="skeleton mt-5 h-btn w-full rounded-full" />
      <div className="skeleton mt-3 h-btn w-full rounded-full" />
    </div>
  );
}
