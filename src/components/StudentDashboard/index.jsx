
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabaseClient';
import { toast } from '@/components/ui/use-toast';
import StudentStats from '@/components/StudentDashboard/StudentStats';
import StudentTabs from '@/components/StudentDashboard/StudentTabs';
import CompetitionsView from '@/components/StudentDashboard/CompetitionsView';
import PollsView from '@/components/StudentDashboard/PollsView';
import ForumView from '@/components/StudentDashboard/ForumView';
import { Loader2 } from 'lucide-react';

const StudentDashboard = ({ user }) => {
  const [competitions, setCompetitions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [forumPosts, setForumPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('competitions');
  const [loadingData, setLoadingData] = useState(true);

  const fetchData = async (tableName, setDataFunction, errorMessage) => {
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      toast({ title: errorMessage, description: error.message, variant: "destructive" });
    } else {
      setDataFunction(data || []);
    }
  };

  useEffect(() => {
    const loadAllData = async () => {
      setLoadingData(true);
      await Promise.all([
        fetchData('competitions', setCompetitions, "Error fetching competitions"),
        fetchData('polls', setPolls, "Error fetching polls"),
        fetchData('forum_posts', setForumPosts, "Error fetching forum posts"),
      ]);
      setLoadingData(false);
    };
    if (user) {
      loadAllData();
    }
  }, [user]);

  const handleRegisterForCompetition = async (compId) => {
    const compToUpdate = competitions.find(comp => comp.id === compId);
    if (!compToUpdate) return;

    const newRegistration = {
      user_id: user.id,
      user_name: user.name,
      user_email: user.email,
      registered_at: new Date().toISOString()
    };
    
    const updatedRegistrations = [...(compToUpdate.registrations || []), newRegistration];

    const { error } = await supabase
      .from('competitions')
      .update({ registrations: updatedRegistrations })
      .eq('id', compId);

    if (error) {
      toast({ title: "Registration Error", description: error.message, variant: "destructive" });
    } else {
      setCompetitions(competitions.map(comp => comp.id === compId ? { ...comp, registrations: updatedRegistrations } : comp));
      toast({
        title: "Registration Successful! 🎉",
        description: "You've been registered for the competition",
      });
    }
  };

  const handleVoteInPoll = async (pollId, optionIndex) => {
    const pollToUpdate = polls.find(p => p.id === pollId);
    if (!pollToUpdate) return;

    const currentVotes = pollToUpdate.votes || {};
    const updatedVotes = { ...currentVotes, [user.id]: optionIndex };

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

  const handleSubmitForumPost = async (newPostContent) => {
    if (!newPostContent.trim()) return;
    
    const post = {
      content: newPostContent,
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
      toast({
        title: "Post Shared! 💬",
        description: "Your thoughts have been shared with the community",
      });
      return true; 
    }
    return false;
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

  if (loadingData) {
     return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16"
        >
          <Loader2 className="w-full h-full text-blue-500 animate-spin"/>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 sm:p-6 max-w-7xl mx-auto"
    >
      <div className="mb-8">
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
          Participate in competitions, vote in polls, and share your thoughts.
        </motion.p>
      </div>

      <StudentStats 
        competitions={competitions} 
        polls={polls} 
        forumPosts={forumPosts} 
        user={user} 
      />

      <StudentTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'competitions' && (
          <CompetitionsView 
            competitions={competitions} 
            user={user} 
            onRegister={handleRegisterForCompetition} 
          />
        )}
        {activeTab === 'polls' && (
          <PollsView 
            polls={polls} 
            user={user} 
            onVote={handleVoteInPoll} 
          />
        )}
        {activeTab === 'forum' && (
          <ForumView 
            forumPosts={forumPosts} 
            onSubmitPost={handleSubmitForumPost} 
            onLikePost={handleLikePost} 
          />
        )}
      </motion.div>
    </motion.div>
  );
};

export default StudentDashboard;
