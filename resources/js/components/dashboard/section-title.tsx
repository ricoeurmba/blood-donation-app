export function SectionTitle({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-950">{title}</h2>
            <p className="text-sm text-slate-600">{description}</p>
        </div>
    );
}
