import { Alert } from "@/types";

export const alerts: Alert[] = [
  {
    id: "ALT-001",
    severity: "Critical",
    shipmentId: "BX-2847",
    drugName: "BLINCYTO",
    description:
      "LSTM ensemble predicts 8°C excursion breach within ~47 minutes. Autoencoder reconstruction error 3.2σ above baseline — consistent with progressive refrigeration degradation.",
    recommendedAction:
      "Immediately contact FedEx Custom Critical dispatch. Initiate backup cooling protocol. Prepare contingency reroute to nearest qualified cold storage facility (Memphis hub, 22 min ETA).",
    confidence: 0.94,
    timestamp: "2026-03-05T14:23:00Z",
  },
  {
    id: "ALT-002",
    severity: "Critical",
    shipmentId: "KB-7782",
    drugName: "KYPROLIS",
    description:
      "Autoencoder detected abnormal thermal cycling pattern — reconstruction error 2.8σ above normal. Pattern consistent with intermittent door seal failure or refrigeration unit short-cycling.",
    recommendedAction:
      "Alert DHL Temperature Management operations center. Request immediate physical inspection of container seal integrity at next transit point (Frankfurt hub).",
    confidence: 0.91,
    timestamp: "2026-03-05T14:18:00Z",
  },
  {
    id: "ALT-003",
    severity: "Elevated",
    shipmentId: "RP-1193",
    drugName: "Repatha",
    description:
      "LSTM forecasts upper threshold approach within 90 minutes. Temperature has risen 1.2°C over the past 3 hours — rate exceeds seasonal norms for transatlantic routes.",
    recommendedAction:
      "Notify World Courier flight operations. Pre-position active cooling intervention at Dublin receiving facility. Increase monitoring frequency to 1-minute intervals.",
    confidence: 0.87,
    timestamp: "2026-03-05T14:15:00Z",
  },
  {
    id: "ALT-004",
    severity: "Elevated",
    shipmentId: "NP-2205",
    drugName: "Nplate",
    description:
      "Rate-of-change anomaly detected: warming at 0.4°C/hr — approximately 2× normal rate for this route and packaging type. May indicate compromised insulation or ambient temperature spike.",
    recommendedAction:
      "Contact Marken operations for in-transit status check. Verify ambient conditions at current aircraft position. Review packaging validation records for va-Q-tec unit.",
    confidence: 0.82,
    timestamp: "2026-03-05T14:10:00Z",
  },
  {
    id: "ALT-005",
    severity: "Watch",
    shipmentId: "PL-4421",
    drugName: "Prolia",
    description:
      "SPC control chart drift detected — temperature trending toward upper control limit. Western Electric Rule 2 triggered (2 of 3 consecutive points beyond 2σ). Not yet critical but warrants monitoring.",
    recommendedAction:
      "Increase monitoring cadence to 5-minute intervals. Flag for manual review at next checkpoint (London Heathrow receiving). No carrier intervention needed at this time.",
    confidence: 0.76,
    timestamp: "2026-03-05T14:05:00Z",
  },
];
