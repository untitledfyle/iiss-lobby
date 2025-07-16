import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, BarChart3, MessageSquare, Calendar, TrendingUp, Users, Award, Star } from 'lucide-react';

const StudentStats = ({ competitions, polls, forumPosts, user }) => {
  const myRegistrationsCount = competitions.filter(comp => 
    comp.registrations?.some(reg => reg.user_id === user.id)
  ).length;

  const stats = [
    {
      title: 'Available Competitions',
      value: competitions.length,
      icon: Trophy,
      color: 'from-yellow-400 to-orange-500',
      bgColor: 'bg-yellow-500/20',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Active Polls',
      value: polls.length,
      icon: BarChart3,
      color: 'from-blue-400 to-purple-500',
      bgColor: 'bg-blue-500/20',
      change: '+8%',
      trend: 'up'
    },
    {
      title: 'Forum Posts',
      value: forumPosts.length,
      icon: MessageSquare,
      color: 'from-green-400 to-teal-500',
      bgColor: 'bg-green-500/20',
      change: '+25%',
      trend: 'up'
    },
    {
      title: 'My Registrations',
      value: myRegistrationsCount,
      icon: Calendar,
      color: 'from-pink-400 to-red-500',
      bgColor: 'bg-pink-500/20',
      change: '+3',
      trend: 'up'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { 
      opacity: 0, 
      y: 20,
      scale: 0.9
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12
      }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
    >
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          variants={itemVariants}
          whileHover={{ 
            scale: 1.05,
            y: -8,
            transition: { type: "spring", stiffness: 400 }
          }}
          className="glass-effect rounded-2xl p-6 card-hover group relative overflow-hidden"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 20px 20px, currentColor 1px, transparent 1px)`,
              backgroundSize: '40px 40px'
            }} />
          </div>

          {/* Animated Background Glow */}
          <motion.div
            className={`absolute inset-0 ${stat.bgColor} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0, 0.1, 0]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: index * 0.5
            }}
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1">
                <p className="text-white/70 text-sm font-medium mb-1">{stat.title}</p>
                <div className="flex items-baseline gap-2">
                  <motion.p
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ 
                      delay: index * 0.1 + 0.5,
                      type: "spring",
                      stiffness: 200
                    }}
                    className="text-3xl font-bold text-white"
                  >
                    {stat.value}
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 + 0.7 }}
                    className="flex items-center gap-1 text-green-400 text-sm font-medium"
                  >
                    <TrendingUp className="w-3 h-3" />
                    {stat.change}
                  </motion.div>
                </div>
              </div>
              
              <motion.div
                whileHover={{ 
                  rotate: [0, -10, 10, 0],
                  scale: 1.1
                }}
                transition={{ duration: 0.5 }}
                className={`w-14 h-14 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center relative group-hover:shadow-lg transition-shadow`}
              >
                <stat.icon className="w-7 h-7 text-white" />
                
                {/* Icon Glow Effect */}
                <motion.div
                  className="absolute inset-0 rounded-xl"
                  animate={{
                    boxShadow: [
                      '0 0 0 0 rgba(255, 255, 255, 0)',
                      '0 0 0 4px rgba(255, 255, 255, 0.1)',
                      '0 0 0 0 rgba(255, 255, 255, 0)'
                    ]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: index * 0.3
                  }}
                />
              </motion.div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-white/10 rounded-full h-1 mb-3 overflow-hidden">
              <motion.div
                className={`h-full bg-gradient-to-r ${stat.color} rounded-full`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((stat.value / 10) * 100, 100)}%` }}
                transition={{ 
                  delay: index * 0.1 + 0.8,
                  duration: 1,
                  ease: "easeOut"
                }}
              />
            </div>

            {/* Additional Info */}
            <div className="flex items-center justify-between text-xs text-white/50">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                Active
              </span>
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center gap-1"
              >
                <Star className="w-3 h-3 text-yellow-400" />
                Live
              </motion.span>
            </div>
          </div>

          {/* Hover Effect Overlay */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: `linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%)`
            }}
          />
        </motion.div>
      ))}
    </motion.div>
  );
};

export default StudentStats;