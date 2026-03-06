"use client";

import { X } from "lucide-react";

interface MethodologyModalProps {
  onClose: () => void;
}

function FlowDiagram({ steps }: { steps: string[] }) {
  return (
    <div className="flex items-center gap-0 overflow-x-auto py-3 my-3">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center shrink-0">
          <div className="bg-[#1a4480] text-white text-xs font-medium px-3 py-2 rounded-md whitespace-nowrap">
            {step}
          </div>
          {i < steps.length - 1 && (
            <svg
              width="24"
              height="16"
              viewBox="0 0 24 16"
              className="shrink-0 mx-0.5"
            >
              <path
                d="M0 8 L16 8 M12 3 L18 8 L12 13"
                stroke="#1a4480"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6 last:mb-0">
      <h3 className="text-lg font-bold text-[#1a4480] mb-2">{title}</h3>
      <div className="text-sm text-gray-600 leading-relaxed space-y-2">
        {children}
      </div>
    </div>
  );
}

export default function MethodologyModal({ onClose }: MethodologyModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold text-[#1a4480] mb-1">
          How It Works
        </h2>
        <p className="text-xs text-gray-400 mb-6">
          ML methodology behind BioChain Monitor
        </p>

        <Section title="The Problem">
          <p>
            Amgen&apos;s biologic portfolio (Repatha, Prolia, BLINCYTO, TEZSPIRE,
            EVENITY) requires strict 2°C–8°C refrigerated distribution.
            Approximately 32% of biologic shipments encounter temperature
            challenges during transit. Excursions risk product degradation,
            patient safety, and $50K–$500K+ per pallet in losses.
          </p>
        </Section>

        <Section title="Detection — Isolation Forest">
          <p>
            Unsupervised anomaly detection ideal for rare-event scenarios where
            labeled failure data doesn&apos;t exist. Isolates outliers in
            multi-dimensional sensor space (temperature, rate-of-change, ambient
            differential). Outputs a confidence score indicating how abnormal a
            reading is.
          </p>
          <FlowDiagram
            steps={[
              "Sensor Data",
              "Feature Engineering",
              "Isolation Forest",
              "Anomaly Score",
              "Alert",
            ]}
          />
        </Section>

        <Section title="Prediction — LSTM Network">
          <p>
            Long Short-Term Memory networks capture temporal dependencies in
            time-series data. Predicts temperature 30–60 min ahead by learning
            from historical patterns, ambient weather, and packaging thermal
            profiles. Enables proactive intervention before product compromise.
          </p>
          <FlowDiagram
            steps={[
              "Historical Temps + Ambient + Packaging",
              "LSTM",
              "Predicted Trajectory",
              "Time-to-Excursion",
            ]}
          />
        </Section>

        <Section title="Risk Classification">
          <p>
            Engineered features: cumulative °C·hours, rate-of-change, rolling
            variance, door-open proxies, ambient differential. Random Forest
            assigns Green / Yellow / Red classification.
          </p>
          <p>
            Composite risk score (0–10) combines anomaly confidence, LSTM
            severity, and route history into a single actionable metric.
          </p>
        </Section>

        <Section title="SPC & ITCV Alignment">
          <p>
            Statistical Process Control with dynamic control limits catches slow
            drift that point-in-time thresholds miss. Aligns with Amgen&apos;s
            In-Transit Cold-chain Verification (ITCV) framework — extending
            process capability thinking from manufacturing to distribution.
          </p>
          <p>
            SPC serves as the baseline monitoring layer; ML models provide the
            improvement layer for predictive and anomaly-based detection.
          </p>
        </Section>

        <Section title="Business Impact">
          <p>
            <span className="font-semibold text-gray-800">False negative</span>
            : destroyed shipment ($50K–$500K).{" "}
            <span className="font-semibold text-gray-800">False positive</span>
            : unnecessary reroute ($2K–$5K).
          </p>
          <p>
            The 100:1 cost asymmetry drives high-recall tuning (&gt;90% with
            &lt;15% FPR). Target: 73% proactive intervention rate.
          </p>
        </Section>

        <div className="mt-6 pt-4 border-t border-[#e5e7eb]">
          <p className="text-xs text-gray-400 text-center">
            This dashboard is a proof-of-concept. For the full ML pipeline, see
            the companion Jupyter notebook.{" "}
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600"
            >
              View on GitHub →
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
