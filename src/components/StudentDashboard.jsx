import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button'; // Reverted to original path
import { toast } from '@/components/ui/use-toast'; // Reverted to original path
import TargetCursor from '@/components/TargetCursor';
import { 
  Trophy, 
  BarChart3, 
  MessageSquare, 
  Calendar,
  Send,
  Heart,
  MessageCircle,
  ImageIcon
} from 'lucide-react';
import CompetitionCard from '@/components/CompetitionCard'; // Reverted to original path
import PollCard from '@/components/PollCard'; // Reverted to original path
import { supabase } from '@/lib/supabaseClient'; // Reverted to original path
import Notifications from './Notifications';
import AchievementsView from '@/components/StudentDashboard/AchievementsView';

const StudentDashboard = ({ user }) => {
  const [competitions, setCompetitions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [forumPosts, setForumPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [activeTab, setActiveTab] = useState('competitions');
  const [loadingData, setLoadingData] = useState(true);

  const handleNameClick = (e) => {
    if (e.shiftKey) {
      window.open('https://www.youtube.com/watch?v=xvFZjo5PgG0&list=RDxvFZjo5PgG0&start_radio=1', '_blank', 'noopener');
    }
  };

  const fetchCompetitions = async () => {
    const { data, error } = await supabase
      .from('competitions')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      toast({ title: "Error fetching competitions", description: error.message, variant: "destructive" });
    } else {
      setCompetitions(data || []);
    }
  };

  const fetchPolls = async () => {
    const { data, error } = await supabase
      .from('polls')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      toast({ title: "Error fetching polls", description: error.message, variant: "destructive" });
    } else {
      setPolls(data || []);
    }
  };

  const fetchForumPosts = async () => {
    const { data, error } = await supabase
      .from('forum_posts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      toast({ title: "Error fetching forum posts", description: error.message, variant: "destructive" });
    } else {
      setForumPosts(data || []);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoadingData(true);
      await Promise.all([fetchCompetitions(), fetchPolls(), fetchForumPosts()]);
      setLoadingData(false);
    };
    loadData();
  }, []);

  const handleRegisterForCompetition = async (compId) => {
    const compToUpdate = competitions.find(c => c.id === compId);
    if (!compToUpdate) return;

    const newRegistration = {
      user_id: user.id,
      user_name: user.name,
      user_email: user.email,
      registered_at: new Date().toISOString()
    };
    
    // This part of the code is not directly used by CompetitionCard's handleRegister
    // as it uses an RPC. Keeping it here in case there's another path that uses this.
    const updatedRegistrations = [...(compToUpdate.registrations || []), newRegistration];

    const { error } = await supabase
      .from('competitions')
      .update({ registrations: updatedRegistrations })
      .eq('id', compId);

    if (error) {
      toast({ title: "Registration Error", description: error.message, variant: "destructive" });
    } else {
      setCompetitions(competitions.map(c => c.id === compId ? { ...c, registrations: updatedRegistrations } : c));
      toast({
        title: "Registration Successful! 🎉",
        description: "You've been registered for the competition",
      });
    }
  };

  const handleVoteInPoll = async (pollId, optionIndex) => {
    const pollToUpdate = polls.find(p => p.id === pollId);
    if (!pollToUpdate) return;

    const updatedVotes = { ...(pollToUpdate.votes || {}), [user.id]: optionIndex };

    const { error } = await supabase
      .from('polls')
      .update({ votes: updatedVotes })
      .eq('id', pollId);

    if (error) {
      toast({ title: "Voting Error", description: error.message, variant: "destructive" });
    } else {
      setPolls(polls.map(p => p.id === pollId ? { ...p, votes: updatedVotes } : p));
      toast({
        title: "Vote Recorded! 📊",
        description: "Thank you for participating in the poll",
      });
    }
  };

  const handleSubmitForumPost = async () => {
    if (!newPost.trim()) return;
    
    const post = {
      content: newPost,
      author_name: user.name,
      author_id: user.id,
      likes: 0,
      replies: []
    };
    
    const { data, error } = await supabase
      .from('forum_posts')
      .insert([post])
      .select();

    if (error) {
      toast({ title: "Error sharing post", description: error.message, variant: "destructive" });
    } else if (data) {
      setForumPosts([data[0], ...forumPosts]);
      setNewPost('');
      toast({
        title: "Post Shared! 💬",
        description: "Your thoughts have been shared with the community",
      });
    }
  };

  const handleLikePost = async (postId) => {
    const postToUpdate = forumPosts.find(p => p.id === postId);
    if (!postToUpdate) return;

    const newLikes = (postToUpdate.likes || 0) + 1;

    const { error } = await supabase
      .from('forum_posts')
      .update({ likes: newLikes })
      .eq('id', postId);

    if (error) {
      toast({ title: "Error liking post", description: error.message, variant: "destructive" });
    } else {
      setForumPosts(forumPosts.map(p => p.id === postId ? { ...p, likes: newLikes } : p));
    }
  };

  const myRegistrationsCount = competitions.filter(comp => 
    comp.registrations?.some(reg => reg.user_id === user.id)
  ).length;

  const stats = [
    {
      title: 'Available Competitions',
      value: competitions.length,
      icon: Trophy,
      color: 'from-yellow-400 to-orange-500',
      targetTab: 'competitions'
    },
    {
      title: 'Active Polls',
      value: polls.length,
      icon: BarChart3,
      color: 'from-blue-400 to-purple-500',
      targetTab: 'polls'
    },
    {
      title: 'Forum Posts',
      value: forumPosts.length,
      icon: MessageSquare,
      color: 'from-green-400 to-teal-500',
      targetTab: 'forum'
    },
    {
      title: 'My Registrations',
      value: myRegistrationsCount,
      icon: Calendar,
      color: 'from-pink-400 to-red-500',
      targetTab: 'competitions'
    }
  ];

  const tabs = [
    { id: 'competitions', label: 'Competitions', icon: Trophy },
    { id: 'polls', label: 'Polls', icon: BarChart3 },
    { id: 'forum', label: 'Student Forum', icon: MessageSquare },
    { id: 'achievements', label: 'Achievements', icon: ImageIcon }
  ];

  if (loadingData) {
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
      <TargetCursor targetSelector="button, [role='button'], .card-hover, .cursor-pointer, a" />
      <div className="mb-8 flex items-center justify-between">
        <div>
          <motion.h1
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="text-3xl sm:text-4xl font-bold text-white mb-2"
          >
            Student Dashboard
          </motion.h1>
          <motion.p
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-white/70"
          >
            View competitions, polls, forum, and achievements
          </motion.p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleNameClick}
            className="text-white/80 hover:text-white transition-colors text-sm"
            aria-label="User name"
            title="Shift+Click"
          >
            {user?.name || user?.email || 'User'}
          </button>
          <Notifications userId={user.id} />
        </div>
      </div>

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
            onClick={() => stat.targetTab && setActiveTab(stat.targetTab)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && stat.targetTab) {
                e.preventDefault();
                setActiveTab(stat.targetTab);
              }
            }}
            aria-label={`Go to ${stat.title}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">{stat.title}</p>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </div>
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center`}
                onClick={(e) => {
                  e.stopPropagation();
                  stat.targetTab && setActiveTab(stat.targetTab);
                }}
                role="button"
                aria-label={`${stat.title} icon`}
              >
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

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

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'competitions' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {competitions.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Trophy className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <p className="text-white/60 text-lg">No competitions available</p>
                <p className="text-white/40">Check back later for new competitions!</p>
              </div>
            ) : (
              competitions.map((comp) => (
                <CompetitionCard
                  key={comp.id}
                  competition={comp}
                  user={user}
                  onRegister={handleRegisterForCompetition} // This handler is local, not used by CompetitionCard's internal logic
                />
              ))
            )}
          </div>
        )}

        {activeTab === 'polls' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {polls.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <BarChart3 className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <p className="text-white/60 text-lg">No polls available</p>
                <p className="text-white/40">Check back later for new polls!</p>
              </div>
            ) : (
              polls.map((poll) => (
                <PollCard
                  key={poll.id}
                  poll={poll}
                  user={user}
                  onVote={handleVoteInPoll}
                />
              ))
            )}
          </div>
        )}

        {activeTab === 'forum' && (
          <div className="space-y-6">
            <div className="glass-effect rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Share Your Thoughts</h3>
              <div className="space-y-4">
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder="What's on your mind? Share your worries, thoughts, or suggestions..."
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                />
                <Button
                  onClick={handleSubmitForumPost}
                  disabled={!newPost.trim()}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-6 py-2 rounded-xl"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Share Post
                </Button>
              </div>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {forumPosts.length === 0 ? (
                <div className="text-center py-12 glass-effect rounded-2xl">
                  <MessageSquare className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <p className="text-white/60 text-lg">No posts yet</p>
                  <p className="text-white/40">Be the first to share your thoughts!</p>
                </div>
              ) : (
                forumPosts.map((post) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-effect rounded-2xl p-6"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-semibold text-white">{post.author_name}</h4>
                        <p className="text-white/50 text-sm">
                          {new Date(post.created_at).toLocaleDateString()} at{' '}
                          {new Date(post.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-white/80 mb-4 whitespace-pre-wrap">{post.content}</p>
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleLikePost(post.id)}
                        className="flex items-center space-x-2 text-white/60 hover:text-red-400 transition-colors"
                      >
                        <Heart className="w-4 h-4" />
                        <span>{post.likes || 0}</span>
                      </button>
                      <button
                        onClick={() => toast({
                          title: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀"
                        })}
                        className="flex items-center space-x-2 text-white/60 hover:text-blue-400 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Reply</span>
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'achievements' && (
          <AchievementsView isCouncil={false} />
        )}
      </motion.div>
    </motion.div>
  );
};

export default StudentDashboard;