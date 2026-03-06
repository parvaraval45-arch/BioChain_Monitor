interface MetricCardProps {
  label: string;
  value: string;
  valueColor: string;
  subtext: string;
}

export default function MetricCard({ label, value, valueColor, subtext }: MetricCardProps) {
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-lg p-6">
      <p className="text-xs tracking-widest text-gray-500 uppercase">{label}</p>
      <p className={`text-3xl font-bold ${valueColor}`}>{value}</p>
      <p className="text-sm text-gray-500">{subtext}</p>
    </div>
  );
}
