"use client";

import { useState } from "react";
import Header from "@/components/Header";
import TabNavigation from "@/components/TabNavigation";
import MetricCard from "@/components/MetricCard";
import ShipmentTable from "@/components/LiveMonitoring/ShipmentTable";
import PredictionChart from "@/components/PredictiveAlerts/PredictionChart";
import AlertQueue from "@/components/PredictiveAlerts/AlertQueue";
import InsightCallout from "@/components/InsightCallout";
import RiskHeatmap from "@/components/RouteAnalytics/RiskHeatmap";
import RootCauseDonut from "@/components/RouteAnalytics/RootCauseDonut";
import ExcursionTrend from "@/components/RouteAnalytics/ExcursionTrend";
import MethodologyModal from "@/components/MethodologyModal";

const TABS = ["Live Monitoring", "Predictive Alerts", "Route Analytics"];

export default function Home() {
  const [activeTab, setActiveTab] = useState(0);
  const [showMethodology, setShowMethodology] = useState(false);

  return (
    <div className="min-h-screen bg-[#f9fafb] flex flex-col">
      <Header />
      <TabNavigation
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onHowItWorks={() => setShowMethodology(true)}
      />

      <main className="flex-1 p-6 space-y-6">
        {activeTab === 0 && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              <MetricCard
                label="Active Shipments"
                value="24"
                valueColor="text-[#1a4480]"
                subtext="across 12 distribution lanes"
              />
              <MetricCard
                label="At Risk"
                value="3"
                valueColor="text-amber-500"
                subtext="↑ 1 since last scan"
              />
              <MetricCard
                label="Excursions Today"
                value="1"
                valueColor="text-red-600"
                subtext="BLINCYTO shipment BX-2847"
              />
              <MetricCard
                label="Avg Detection Lead Time"
                value="47 min"
                valueColor="text-green-600"
                subtext="before threshold breach"
              />
            </div>
            <ShipmentTable />
          </>
        )}

        {activeTab === 1 && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              <MetricCard
                label="Predictions Active"
                value="6"
                valueColor="text-[#1a4480]"
                subtext="LSTM + autoencoder ensemble"
              />
              <MetricCard
                label="Predicted Excursions"
                value="2"
                valueColor="text-red-600"
                subtext="within next 4 hours"
              />
              <MetricCard
                label="Model Accuracy"
                value="94.2%"
                valueColor="text-green-600"
                subtext="validated on 90-day history"
              />
              <MetricCard
                label="Interventions Triggered"
                value="8"
                valueColor="text-[#1a4480]"
                subtext="this week • 100% effective"
              />
            </div>
            <PredictionChart />
            <AlertQueue />
            <InsightCallout>
              <span className="font-semibold text-gray-900">
                Proactive intervention rate: 87%.
              </span>
              {" "}
              Of the 23 excursions predicted by the ML ensemble over the past 90
              days, 20 were successfully prevented through automated carrier
              alerts and rerouting. Average lead time: 47 minutes before
              threshold breach. Estimated product savings: $2.4M.
            </InsightCallout>
          </>
        )}

        {activeTab === 2 && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              <MetricCard
                label="Routes Monitored"
                value="18"
                valueColor="text-[#1a4480]"
                subtext="active distribution lanes"
              />
              <MetricCard
                label="High-Risk Corridors"
                value="4"
                valueColor="text-red-600"
                subtext="seasonal excursion rate >8%"
              />
              <MetricCard
                label="Avg Excursion Rate"
                value="4.7%"
                valueColor="text-amber-500"
                subtext="↓ 38% since AI deployment"
              />
              <MetricCard
                label="Product Value at Risk"
                value="$340M"
                valueColor="text-[#1a4480]"
                subtext="monthly shipment value on monitored routes"
              />
            </div>
            <RiskHeatmap />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RootCauseDonut />
              <ExcursionTrend />
            </div>
            <InsightCallout>
              <span className="font-semibold text-gray-900">
                AI-driven monitoring reduced excursion rate by 38% since
                deployment.
              </span>
              {" "}
              Primary improvements on Juncos → Memphis (+52% reduction) and
              Thousand Oaks → São Paulo (+41% reduction) corridors. Remaining
              high-risk routes targeted for Q3 2026 packaging upgrade program.
            </InsightCallout>
          </>
        )}
      </main>

      <footer className="text-sm text-center text-gray-400 py-6 border-t border-[#e5e7eb]">
        Prototype by Parva Raval | Duke MEM &apos;26 | Built for Amgen Global Supply Chain | Data: Simulated cold chain sensor data
      </footer>

      {showMethodology && (
        <MethodologyModal onClose={() => setShowMethodology(false)} />
      )}
    </div>
  );
}
