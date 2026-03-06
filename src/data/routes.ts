import { HeatmapRoute, RootCause, ExcursionTrendPoint } from "@/types";

export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const heatmapRoutes: HeatmapRoute[] = [
  {
    origin: "Juncos, PR",
    destination: "Memphis, TN",
    months: [3.2, 3.5, 4.1, 5.8, 7.2, 9.4, 12.3, 11.8, 8.1, 5.3, 3.8, 3.1],
  },
  {
    origin: "Thousand Oaks, CA",
    destination: "Dublin, IE",
    months: [1.8, 1.6, 2.1, 2.4, 2.8, 3.2, 3.6, 3.4, 2.9, 2.2, 1.9, 1.7],
  },
  {
    origin: "Breda, NL",
    destination: "Tokyo, JP",
    months: [2.4, 2.1, 2.6, 3.8, 4.5, 5.2, 6.1, 6.8, 5.4, 3.6, 2.8, 2.3],
  },
  {
    origin: "West Greenwich, RI",
    destination: "Chicago, IL",
    months: [2.8, 2.5, 2.2, 1.9, 2.4, 3.1, 3.8, 3.5, 2.7, 2.1, 2.6, 3.2],
  },
  {
    origin: "Juncos, PR",
    destination: "Frankfurt, DE",
    months: [2.9, 2.7, 3.4, 4.2, 5.6, 7.8, 9.1, 8.7, 6.3, 4.1, 3.2, 2.8],
  },
  {
    origin: "Thousand Oaks, CA",
    destination: "S\u00e3o Paulo, BR",
    months: [4.1, 4.5, 3.8, 3.2, 2.8, 2.4, 2.6, 2.9, 3.5, 4.2, 4.8, 5.1],
  },
  {
    origin: "Breda, NL",
    destination: "London, UK",
    months: [1.2, 1.1, 1.4, 1.6, 1.9, 2.2, 2.5, 2.4, 2.0, 1.5, 1.3, 1.1],
  },
  {
    origin: "West Greenwich, RI",
    destination: "Seoul, KR",
    months: [2.6, 2.3, 2.8, 3.4, 4.1, 5.3, 6.4, 7.1, 5.8, 3.9, 2.9, 2.5],
  },
];

export const rootCauses: RootCause[] = [
  { cause: "Ground Transfer Delays", percentage: 34, color: "#dc2626" },
  { cause: "Carrier Refrigeration Failure", percentage: 22, color: "#f59e0b" },
  { cause: "Customs Hold Without Climate Storage", percentage: 18, color: "#f97316" },
  { cause: "Last-Mile Delivery Gap", percentage: 15, color: "#3b82f6" },
  { cause: "Packaging Degradation", percentage: 11, color: "#8b5cf6" },
];

const trendMonths = [
  "Apr 2025", "May 2025", "Jun 2025", "Jul 2025",
  "Aug 2025", "Sep 2025", "Oct 2025", "Nov 2025",
  "Dec 2025", "Jan 2026", "Feb 2026", "Mar 2026",
];
const trendCounts = [18, 16, 14, 13, 15, 19, 22, 20, 14, 11, 9, 8];
const trendRates = [7.2, 6.8, 6.1, 5.8, 5.9, 6.4, 6.9, 6.5, 5.4, 4.8, 4.4, 4.1];

export const excursionTrend: ExcursionTrendPoint[] = trendMonths.map((month, i) => ({
  month,
  excursions: trendCounts[i],
  rate: trendRates[i],
}));
