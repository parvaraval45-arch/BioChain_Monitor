type Status = "Critical" | "Elevated" | "Moderate" | "Watch" | "Safe";

const statusStyles: Record<Status, string> = {
  Critical: "bg-red-600 text-white",
  Elevated: "bg-amber-500 text-white",
  Moderate: "bg-orange-400 text-white",
  Watch: "bg-blue-500 text-white",
  Safe: "bg-green-500 text-white",
};

interface StatusBadgeProps {
  status: Status;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${statusStyles[status]}`}>
      {status}
    </span>
  );
}
