export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-10 px-4 py-12 sm:px-6">
      <div className="space-y-3">
        <div className="h-4 w-32 rounded-full bg-[#18181C]" />
        <div className="h-10 w-80 max-w-full rounded-xl bg-[#18181C]" />
        <div className="h-4 w-64 max-w-full rounded-lg bg-[#18181C]" />
      </div>

      <div className="flex gap-2.5 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-9 w-28 shrink-0 rounded-full bg-[#18181C]" />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-2xl border border-[#CC9E4A]/15 bg-[#121215]"
          >
            <div className="aspect-[4/5] w-full bg-[#18181C]" />
            <div className="space-y-2.5 p-4">
              <div className="h-3 w-20 rounded bg-[#18181C]" />
              <div className="h-5 w-4/5 rounded bg-[#18181C]" />
              <div className="flex items-center justify-between pt-2">
                <div className="h-4 w-20 rounded bg-[#18181C]" />
                <div className="h-7 w-16 rounded-full bg-[#18181C]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
