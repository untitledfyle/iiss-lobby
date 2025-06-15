import React from 'react';
import { Trophy, BarChart3, MessageSquare } from 'lucide-react';

const StudentTabs = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'competitions', label: 'Competitions', icon: Trophy },
    { id: 'polls', label: 'Polls', icon: BarChart3 },
    { id: 'forum', label: 'Student Forum', icon: MessageSquare }
  ];

  return (
    <div className="glass-effect rounded-2xl p-2 mb-8">
      <div className="flex space-x-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <tab.icon className="w-5 h-5 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default StudentTabs;