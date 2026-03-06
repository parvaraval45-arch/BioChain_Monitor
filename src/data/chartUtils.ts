import type { TemperaturePoint, PredictionCurve } from "@/types";

// Simple seeded random from shipment ID
function seededRandom(seed: string): () => number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    h = Math.imul(h ^ (h >>> 13), 0x45d9f3b);
    h = (h ^ (h >>> 16)) >>> 0;
    return (h % 10000) / 10000;
  };
}

const CRITICAL_IDS = new Set(["BX-2847", "RP-1193", "KB-7782"]);

export function generateTemperatureTimeline(shipmentId: string): TemperaturePoint[] {
  const rand = seededRandom(shipmentId);
  const isCritical = CRITICAL_IDS.has(shipmentId);
  const points: TemperaturePoint[] = [];

  const baseTemp = isCritical ? 5.0 : 4.5 + rand() * 0.5;
  const phaseShift = rand() * Math.PI * 2;

  for (let h = 0; h <= 24; h += 0.5) {
    // Smooth sinusoidal base with small noise
    const sinComponent = Math.sin((h / 24) * Math.PI * 2 + phaseShift) * 0.6;
    const noise = (rand() - 0.5) * 0.3;

    let temp: number;
    if (isCritical && h >= 18) {
      // Upward drift in final 6 hours for critical shipments
      const driftHours = h - 18;
      const drift = driftHours * (shipmentId === "BX-2847" ? 0.55 : 0.4);
      temp = baseTemp + sinComponent + noise + drift;
    } else if (isCritical) {
      temp = baseTemp + sinComponent + noise + h * 0.04;
    } else {
      // Safe: keep between 3.5–6.5°C
      temp = baseTemp + sinComponent + noise;
      temp = Math.max(3.5, Math.min(6.5, temp));
    }

    points.push({ hour: h, temp: Math.round(temp * 100) / 100 });
  }

  return points;
}

export function generatePredictionCurve(): PredictionCurve {
  const historical: { time: number; temp: number }[] = [];
  const predicted: { time: number; temp: number; upper: number; lower: number }[] = [];

  // Historical: 0–120 min, trending from ~5°C to ~7.8°C
  for (let t = 0; t <= 120; t += 5) {
    const progress = t / 120;
    const base = 5.0 + progress * 2.8;
    const noise = Math.sin(t * 0.15) * 0.15 + Math.sin(t * 0.07) * 0.1;
    historical.push({
      time: t,
      temp: Math.round((base + noise) * 100) / 100,
    });
  }

  // Predicted: 120–240 min, continuing to ~9.2°C with widening bounds
  for (let t = 120; t <= 240; t += 5) {
    const progress = (t - 120) / 120;
    const base = 7.8 + progress * 1.4;
    const noise = Math.sin(t * 0.12) * 0.1;
    const temp = Math.round((base + noise) * 100) / 100;
    const bound = 0.5 + progress * 0.3; // widens from ±0.5 to ±0.8

    predicted.push({
      time: t,
      temp,
      upper: Math.round((temp + bound) * 100) / 100,
      lower: Math.round((temp - bound) * 100) / 100,
    });
  }

  return { historical, predicted };
}
