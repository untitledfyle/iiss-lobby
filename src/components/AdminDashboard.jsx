import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabaseClient';
import { toast } from '@/components/ui/use-toast';
import { Users, BarChart3, Trophy, MessageSquare, Settings } from 'lucide-react';
import Notifications from './Notifications';

const AdminDashboard = ({ user }) => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCompetitions: 0,
    totalPolls: 0,
    totalForumPosts: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const { count: usersCount, error: usersError } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true })
          .in('role', ['student', 'teacher', 'student-council']); 
        
        if(usersError) throw usersError;

        const { count: competitionsCount, error: competitionsError } = await supabase
          .from('competitions')
          .select('*', { count: 'exact', head: true });
        
        if(competitionsError) throw competitionsError;

        const { count: pollsCount, error: pollsError } = await supabase
          .from('polls')
          .select('*', { count: 'exact', head: true });

        if(pollsError) throw pollsError;

        const { count: forumPostsCount, error: forumPostsError } = await supabase
          .from('forum_posts')
          .select('*', { count: 'exact', head: true });

        if(forumPostsError) throw forumPostsError;
        
        setStats({
          totalUsers: usersCount || 0,
          totalCompetitions: competitionsCount || 0,
          totalPolls: pollsCount || 0,
          totalForumPosts: forumPostsCount || 0,
        });

      } catch (error) {
        toast({ title: "Error fetching stats", description: error.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { title: 'Total Users', value: stats.totalUsers, icon: Users, color: 'from-blue-400 to-purple-500' },
    { title: 'Total Competitions', value: stats.totalCompetitions, icon: Trophy, color: 'from-yellow-400 to-orange-500' },
    { title: 'Total Polls', value: stats.totalPolls, icon: BarChart3, color: 'from-green-400 to-teal-500' },
    { title: 'Total Forum Posts', value: stats.totalForumPosts, icon: MessageSquare, color: 'from-pink-400 to-red-500' },
  ];

  if (loading) {
    return (
     <div className="min-h-screen flex items-center justify-center">
       <motion.div
         animate={{ rotate: 360 }}
         transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
         className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
       />
     </div>
   );
 }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 max-w-7xl mx-auto"
    >
      <div className="mb-8 flex items-center justify-between">
        <div>
          <motion.h1
            initial={{ x: -50 }}
            animate={{ x: 0 }}
            className="text-4xl font-bold text-white mb-2 flex items-center"
          >
            <Settings className="w-10 h-10 mr-3 text-indigo-400" />
            Admin Dashboard
          </motion.h1>
          <motion.p
            initial={{ x: -50 }}
            animate={{ x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/70"
          >
            Global overview of the IISS Portal.
          </motion.p>
        </div>
        <Notifications userId={user.id} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass-effect rounded-2xl p-6 card-hover"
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
      
      <div className="glass-effect rounded-2xl p-6 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Site Management</h2>
        <p className="text-white/70 mb-6">
          Further administrative functionalities (user management, content moderation, settings) can be added here.
        </p>
        <button
          onClick={() => toast({ title: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀" })}
          className="bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white font-semibold px-8 py-3 rounded-xl"
        >
          Access Advanced Settings
        </button>
      </div>

    </motion.div>
  );
};

export default AdminDashboard;