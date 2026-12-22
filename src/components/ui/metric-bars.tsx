type MetricItem = {
  label: string;
  value: number;
  color?: "green" | "amber" | "red" | "blue";
};

const colors: Record<NonNullable<MetricItem["color"]>, string> = {
  green: "bg-green-700",
  amber: "bg-amber-500",
  red: "bg-red-500",
  blue: "bg-blue-600",
};

export function MetricBars({
  title,
  items,
}: {
  title: string;
  items: MetricItem[];
}) {
  const maxValue = Math.max(1, ...items.map((item) => item.value));

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm" aria-label={title}>
      <h3 className="font-bold text-gray-900">{title}</h3>
      <div className="mt-5 space-y-4">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <span className="text-gray-600">{item.label}</span>
              <strong className="tabular-nums text-gray-900">{item.value.toLocaleString()}</strong>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${colors[item.color ?? "green"]}`}
                style={{ width: `${Math.max(item.value > 0 ? 3 : 0, (item.value / maxValue) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
