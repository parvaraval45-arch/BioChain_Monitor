interface TabNavigationProps {
  tabs: string[];
  activeTab: number;
  onTabChange: (index: number) => void;
  onHowItWorks: () => void;
}

export default function TabNavigation({ tabs, activeTab, onTabChange, onHowItWorks }: TabNavigationProps) {
  return (
    <div className="flex items-center justify-between border-b border-[#e5e7eb] bg-white px-6">
      <div className="flex gap-6">
        {tabs.map((tab, i) => (
          <button
            key={tab}
            onClick={() => onTabChange(i)}
            className={`py-3 text-sm transition-colors ${
              i === activeTab
                ? "text-[#1a4480] font-medium border-b-2 border-[#1a4480]"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <button
        onClick={onHowItWorks}
        className="text-sm text-gray-500 hover:text-gray-700"
      >
        ℹ️ How It Works
      </button>
    </div>
  );
}
