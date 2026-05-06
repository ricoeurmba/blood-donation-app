type Metric = {
    label: string;
    value: string | number;
};

export function MetricGrid({ stats }: { stats: Metric[] }) {
    return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((metric) => (
                <div
                    key={metric.label}
                    className="rounded-2xl border border-white/80 bg-white/90 p-4 shadow-sm"
                >
                    <p className="text-sm text-slate-500">{metric.label}</p>
                    <p className="mt-2 text-2xl font-black text-slate-950">
                        {metric.value}
                    </p>
                </div>
            ))}
        </div>
    );
}
