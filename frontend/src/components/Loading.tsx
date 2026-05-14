export function Spinner() {
  return (
    <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
  );
}

export function PageLoading() {
  return (
    <div className="flex items-center justify-center py-24 text-ink-500">
      <Spinner />
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card overflow-hidden animate-pulse">
      <div className="aspect-[4/5] bg-paper-100" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-1/3 bg-paper-100 rounded" />
        <div className="h-5 w-3/4 bg-paper-100 rounded" />
        <div className="h-3 w-1/2 bg-paper-100 rounded" />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="text-center py-20">
      <div className="mx-auto h-12 w-12 rounded-full border border-line bg-white flex items-center justify-center text-ink-300 font-serif text-xl">
        ∅
      </div>
      <h3 className="mt-5 font-serif text-2xl text-ink-900">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-ink-500 max-w-md mx-auto">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
