import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, BarChart3, MessageSquare, Calendar } from 'lucide-react';

const StudentStats = ({ competitions, polls, forumPosts, user, onGoToCompetitions, onGoToPolls, onGoToForum, onGoToRegistrations }) => {
  const myRegistrationsCount = competitions.filter(comp => 
    comp.registrations?.some(reg => reg.user_id === user.id)
  ).length;

  const stats = [
    {
      title: 'Available Competitions',
      value: competitions.length,
      icon: Trophy,
      color: 'from-yellow-400 to-orange-500',
      action: () => onGoToCompetitions && onGoToCompetitions()
    },
    {
      title: 'Active Polls',
      value: polls.length,
      icon: BarChart3,
      color: 'from-blue-400 to-purple-500',
      action: () => onGoToPolls && onGoToPolls()
    },
    {
      title: 'Forum Posts',
      value: forumPosts.length,
      icon: MessageSquare,
      color: 'from-green-400 to-teal-500',
      action: () => onGoToForum && onGoToForum()
    },
    {
      title: 'My Registrations',
      value: myRegistrationsCount,
      icon: Calendar,
      color: 'from-pink-400 to-red-500',
      action: () => onGoToRegistrations && onGoToRegistrations()
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="glass-effect rounded-2xl p-6 card-hover cursor-pointer"
          role="button"
          tabIndex={0}
          onClick={stat.action}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              stat.action && stat.action();
            }
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">{stat.title}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center`}>
              <stat.icon className="w-6 h-6 text-white" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default StudentStats;