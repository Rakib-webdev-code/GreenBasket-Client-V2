export default function Loading() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#fafbf7] px-4">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto h-12 w-12 animate-pulse rounded-2xl bg-green-800/15" />
        <p className="mt-5 text-sm font-semibold text-green-900">Preparing your GreenBasket experience...</p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-green-100">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-green-700" />
        </div>
      </div>
    </main>
  );
}
