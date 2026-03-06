import Image from "next/image";

export default function Header() {
  return (
    <header>
      <div className="bg-white border-b border-[#e5e7eb] px-6 py-4">
        <div className="flex items-start gap-4">
          <Image
            src="/amgen-logo.svg"
            alt="Amgen"
            width={120}
            height={32}
            className="shrink-0 mt-1.5"
            priority
          />
          <div>
            <h1 className="text-2xl font-bold text-[#1a4480]">
              BioChain Monitor: Cold Chain Anomaly Detection &amp; Excursion Prediction
            </h1>
            <p className="text-sm text-gray-500">
              Amgen Global Supply Chain | AI-Powered Biologics Distribution Intelligence | Simulated Data
            </p>
          </div>
        </div>
      </div>
      <div className="bg-amber-500 text-amber-950 text-sm font-medium py-2 px-4 text-center">
        Live Prototype: Demonstrating AI-driven cold chain monitoring concepts for temperature-sensitive biologics
      </div>
    </header>
  );
}
