export type ShipmentStatus = "Critical" | "Elevated" | "Moderate" | "Watch" | "Safe";

export interface Shipment {
  id: string;
  rank: number;
  drugName: string;
  genericName: string;
  route: { origin: string; destination: string };
  currentTemp: number;
  riskScore: number;
  status: ShipmentStatus;
  detectionMethod: string | null;
  trend: "\u2191" | "\u2193" | "\u2192";
  lastUpdated: string;
  metadata: {
    packagingType: string;
    carrier: string;
    departed: string;
    eta: string;
    cumulativeExposure: string;
    shipmentValue: string;
  };
  anomalyDetail: string | null;
}

export interface Alert {
  id: string;
  severity: "Critical" | "Elevated" | "Watch";
  shipmentId: string;
  drugName: string;
  description: string;
  recommendedAction: string;
  confidence: number;
  timestamp: string;
}

export interface HeatmapRoute {
  origin: string;
  destination: string;
  months: number[];
}

export interface RootCause {
  cause: string;
  percentage: number;
  color: string;
}

export interface ExcursionTrendPoint {
  month: string;
  excursions: number;
  rate: number;
}

export interface TemperaturePoint {
  hour: number;
  temp: number;
}

export interface PredictionPoint {
  time: number;
  temp: number;
  upper?: number;
  lower?: number;
}

export interface PredictionCurve {
  historical: { time: number; temp: number }[];
  predicted: { time: number; temp: number; upper: number; lower: number }[];
}

export type TabId = "monitoring" | "alerts" | "analytics";
