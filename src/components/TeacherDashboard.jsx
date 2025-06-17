import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import {
  Plus,
  Trophy,
  BarChart3,
  Users,
  Calendar,
  ExternalLink,
  Eye,
  Vote,
  Loader2
} from 'lucide-react';
import CreateCompetitionModal from '@/components/CreateCompetitionModal';
import CreatePollModal from '@/components/CreatePollModal';
import PollResultsModal from '@/components/PollResultsModal';
import { supabase } from '@/lib/supabaseClient';

const TeacherDashboard = ({ user }) => {
  const [competitions, setCompetitions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [showCreateComp, setShowCreateComp] = useState(false);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  const fetchCompetitions = async () => {
    setLoadingData(true);
    const { data, error } = await supabase
      .from('competitions')
      .select('*, registration(user_id)') // Fetch competitions and their registrations
      .order('created_at', { ascending: false });
    if (error) {
      toast({ title: "Error fetching competitions", description: error.message, variant: "destructive" });
    } else {
      const competitionsWithRegCount = data.map(comp => ({
        ...comp,
        registrations_count: comp.registration ? comp.registration.length : 0
      }));
      setCompetitions(competitionsWithRegCount || []);
    }
    setLoadingData(false);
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

  useEffect(() => {
    fetchCompetitions();
    fetchPolls();

    const competitionSubscription = supabase
      .channel('competitions_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'competitions' }, () => {
        fetchCompetitions();
      })
      .subscribe();

    const pollSubscription = supabase
      .channel('polls_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'polls' }, () => {
        fetchPolls();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(competitionSubscription);
      supabase.removeChannel(pollSubscription);
    };
  }, []);

  const handleCreateCompetition = async (newCompetition) => {
    const { error } = await supabase.from('competitions').insert([newCompetition]);
    if (error) {
      toast({ title: "Error creating competition", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Competition created successfully!" });
      fetchCompetitions();
      setShowCreateComp(false);
    }
  };

  const handleCreatePoll = async (newPoll) => {
    const { error } = await supabase.from('polls').insert([newPoll]);
    if (error) {
      toast({ title: "Error creating poll", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Poll created successfully!" });
      fetchPolls();
      setShowCreatePoll(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    },
  };

  return (
    <motion.div
      className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-gray-900 to-black text-white p-6 sm:p-10"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.h1 className="text-4xl font-bold mb-8 gradient-text text-center sm:text-left" variants={itemVariants}>
        Teacher Dashboard
      </motion.h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Competitions Section */}
        <motion.div className="glass-effect rounded-3xl p-6 shadow-xl flex flex-col" variants={itemVariants}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-white flex items-center">
              <Trophy className="w-6 h-6 mr-3 text-yellow-400" />
              Competitions
            </h2>
            <Button
              onClick={() => setShowCreateComp(true)}
              className="glass-effect border-white/30 text-white hover:bg-white/20"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New
            </Button>
          </div>
          <div className="flex-grow space-y-4">
            {loadingData ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
                <p className="text-white/70 ml-3">Loading competitions...</p>
              </div>
            ) : competitions.length === 0 ? (
              <div className="text-center py-8">
                <Trophy className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <p className="text-white/60 text-lg">No competitions yet</p>
                <p className="text-white/40">Create a new competition to get started!</p>
              </div>
            ) : (
              competitions.map((competition) => (
                <motion.div
                  key={competition.id}
                  className="glass-effect rounded-2xl p-4 border border-white/20 hover:border-blue-400 transition-all duration-300 relative overflow-hidden"
                  variants={itemVariants}
                  whileHover={{ translateY: -3 }}
                >
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-blue-500/10 to-transparent -z-10 rounded-2xl"></div>
                  <h3 className="text-xl font-bold text-white mb-2">{competition.title}</h3>
                  <p className="text-white/80 text-sm mb-3">{competition.description}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm mb-4">
                    <div className="flex items-center text-white/70">
                      <Calendar className="w-4 h-4 mr-2" />
                      Deadline: {new Date(competition.deadline).toLocaleDateString()}
                    </div>
                    <div className="flex items-center text-white/70">
                      <Users className="w-4 h-4 mr-2" />
                      Registrations: {competition.registrations_count}
                    </div>
                    <div className="flex items-center text-white/70">
                      <Eye className="w-4 h-4 mr-2" />
                      Status:
                      <span className={`ml-1 font-semibold ${new Date(competition.deadline) > new Date() ? 'text-green-400' : 'text-red-400'}`}>
                        {new Date(competition.deadline) > new Date() ? 'Active' : 'Expired'}
                      </span>
                    </div>
                    {competition.link && (
                      <a
                        href={competition.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center text-blue-400 hover:underline"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Details Link
                      </a>
                    )}
                  </div>
                  <div className="flex justify-between items-center text-xs text-white/50">
                    <span>Created: {new Date(competition.created_at).toLocaleDateString()}</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>

        {/* Polls Section */}
        <motion.div className="glass-effect rounded-3xl p-6 shadow-xl flex flex-col" variants={itemVariants}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-white flex items-center">
              <BarChart3 className="w-6 h-6 mr-3 text-blue-400" />
              Polls
            </h2>
            <Button
              onClick={() => setShowCreatePoll(true)}
              className="glass-effect border-white/30 text-white hover:bg-white/20"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New
            </Button>
          </div>
          <div className="flex-grow space-y-4">
            {loadingData ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
                <p className="text-white/70 ml-3">Loading polls...</p>
              </div>
            ) : polls.length === 0 ? (
              <div className="text-center py-8">
                <BarChart3 className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <p className="text-white/60 text-lg">No polls yet</p>
                <p className="text-white/40">Create a new poll to gather student opinions!</p>
              </div>
            ) : (
              polls.map((poll) => (
                <motion.div
                  key={poll.id}
                  className="glass-effect rounded-2xl p-4 border border-white/20 hover:border-blue-400 transition-all duration-300"
                  variants={itemVariants}
                  whileHover={{ translateY: -3 }}
                >
                  <h3 className="text-xl font-bold text-white mb-2">{poll.title}</h3>
                  <p className="text-white/80 text-sm mb-3">Options: {poll.options.join(', ')}</p>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <span className="text-xs text-white/50">
                      Created: {new Date(poll.created_at).toLocaleDateString()}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedPoll(poll)}
                      className="glass-effect border-white/30 text-white hover:bg-white/20 text-xs px-2 py-1"
                    >
                      <Vote className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                      Results
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      <CreateCompetitionModal
        isOpen={showCreateComp}
        onClose={() => setShowCreateComp(false)}
        onSubmit={handleCreateCompetition}
      />

      <CreatePollModal
        isOpen={showCreatePoll}
        onClose={() => setShowCreatePoll(false)}
        onSubmit={handleCreatePoll}
      />

      {selectedPoll && (
        <PollResultsModal
          poll={selectedPoll}
          onClose={() => setSelectedPoll(null)}
        />
      )}
    </motion.div>
  );
};

export default TeacherDashboard;