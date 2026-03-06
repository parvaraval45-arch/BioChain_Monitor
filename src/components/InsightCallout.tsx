import { ReactNode } from "react";

interface InsightCalloutProps {
  children: ReactNode;
}

export default function InsightCallout({ children }: InsightCalloutProps) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-700">
      {children}
    </div>
  );
}
