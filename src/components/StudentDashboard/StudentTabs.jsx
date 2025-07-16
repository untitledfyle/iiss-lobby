import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, BarChart3, MessageSquare, Sparkles } from 'lucide-react';

const StudentTabs = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { 
      id: 'competitions', 
      label: 'Competitions', 
      icon: Trophy,
      color: 'from-yellow-400 to-orange-500',
      count: '12'
    },
    { 
      id: 'polls', 
      label: 'Polls', 
      icon: BarChart3,
      color: 'from-blue-400 to-purple-500',
      count: '8'
    },
    { 
      id: 'forum', 
      label: 'Student Forum', 
      icon: MessageSquare,
      color: 'from-green-400 to-teal-500',
      count: '24'
    },
  ];

  return (
    <div className="glass-effect rounded-2xl p-2 mb-8 relative overflow-hidden">
      {/* Background Animation */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10"
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear"
        }}
      />

      <div className="relative z-10 flex space-x-1 sm:space-x-2 overflow-x-auto pb-2 custom-scrollbar">
        {tabs.map((tab, index) => {
          const isActive = activeTab === tab.id;
          
          return (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-shrink-0 relative flex items-center px-4 sm:px-6 py-3 rounded-xl font-medium transition-all duration-300 group ${
                isActive
                  ? 'text-white shadow-lg'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {/* Active Background */}
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className={`absolute inset-0 bg-gradient-to-r ${tab.color} rounded-xl`}
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}

              {/* Hover Background */}
              <motion.div
                className="absolute inset-0 bg-white/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                initial={false}
              />

              <div className="relative z-10 flex items-center gap-2">
                <motion.div
                  animate={isActive ? {
                    rotate: [0, -10, 10, 0],
                    scale: [1, 1.1, 1]
                  } : {}}
                  transition={{ duration: 0.5 }}
                >
                  <tab.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.div>
                
                <span className="text-sm sm:text-base whitespace-nowrap">
                  {tab.label}
                </span>

                {/* Count Badge */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 + 0.3 }}
                  className={`ml-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                    isActive 
                      ? 'bg-white/20 text-white' 
                      : 'bg-white/10 text-white/60'
                  }`}
                >
                  {tab.count}
                </motion.div>

                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full"
                  >
                    <motion.div
                      animate={{
                        scale: [1, 1.5, 1],
                        opacity: [1, 0.5, 1]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity
                      }}
                      className="w-full h-full bg-white rounded-full"
                    />
                  </motion.div>
                )}
              </div>

              {/* Sparkle Effect on Hover */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
              >
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute"
                    style={{
                      left: `${20 + i * 30}%`,
                      top: `${20 + i * 20}%`,
                    }}
                    animate={{
                      scale: [0, 1, 0],
                      rotate: [0, 180, 360],
                      opacity: [0, 1, 0]
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.2
                    }}
                  >
                    <Sparkles className="w-3 h-3 text-white/50" />
                  </motion.div>
                ))}
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom Glow Effect */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        animate={{
          opacity: [0.3, 0.8, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
    </div>
  );
};

export default StudentTabs;