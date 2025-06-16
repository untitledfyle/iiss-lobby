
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
  ShieldCheck
} from 'lucide-react';
import CreateCompetitionModal from '@/components/CreateCompetitionModal';
import CreatePollModal from '@/components/CreatePollModal';
import CompetitionDetailsModal from '@/components/CompetitionDetailsModal';
import PollResultsModal from '@/components/PollResultsModal';
import { supabase } from '@/lib/supabaseClient';

const StudentCouncilDashboard = ({ user }) => {
  const [competitions, setCompetitions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [showCreateComp, setShowCreateComp] = useState(false);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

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

  useEffect(() => {
    const loadData = async () => {
      setLoadingData(true);
      await Promise.all([fetchCompetitions(), fetchPolls()]);
      setLoadingData(false);
    };
    loadData();
  }, []);

  const handleCreateCompetition = async (compData) => {
    const newComp = {
      ...compData,
      created_by: user.id,
      registrations: [] 
    };
    
    const { data, error } = await supabase
      .from('competitions')
      .insert([newComp])
      .select();

    if (error) {
      toast({ title: "Error creating competition", description: error.message, variant: "destructive" });
    } else if (data) {
      setCompetitions([data[0], ...competitions]);
      toast({
        title: "Competition Created! 🏆",
        description: `${compData.title} has been created successfully`,
      });
    }
  };

  const handleCreatePoll = async (pollData) => {
    const newPoll = {
      ...pollData,
      created_by: user.id,
      votes: {} 
    };
    
    const { data, error } = await supabase
      .from('polls')
      .insert([newPoll])
      .select();

    if (error) {
      toast({ title: "Error creating poll", description: error.message, variant: "destructive" });
    } else if (data) {
      setPolls([data[0], ...polls]);
      toast({
        title: "Poll Created! 📊",
        description: `${pollData.question} has been created successfully`,
      });
    }
  };

  const totalRegistrations = competitions.reduce((acc, comp) => acc + (comp.registrations?.length || 0), 0);

  const stats = [
    {
      title: 'Active Competitions',
      value: competitions.length,
      icon: Trophy,
      color: 'from-yellow-400 to-orange-500'
    },
    {
      title: 'Active Polls',
      value: polls.length,
      icon: BarChart3,
      color: 'from-blue-400 to-purple-500'
    },
    {
      title: 'Total Registrations',
      value: totalRegistrations,
      icon: Users,
      color: 'from-green-400 to-teal-500'
    },
    {
      title: 'Council Member',
      value: user.name.split(' ')[0],
      icon: ShieldCheck,
      color: 'from-pink-400 to-red-500'
    }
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
      <div className="mb-8">
        <motion.h1
          initial={{ x: -50 }}
          animate={{ x: 0 }}
          className="text-4xl font-bold text-white mb-2 flex items-center"
        >
          <ShieldCheck className="w-10 h-10 mr-3 text-cyan-400" />
          Student Council Dashboard
        </motion.h1>
        <motion.p
          initial={{ x: -50 }}
          animate={{ x: 0 }}
          transition={{ delay: 0.1 }}
          className="text-white/70"
        >
          Oversee and manage school activities, competitions, and polls.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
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

      <div className="flex flex-wrap gap-4 mb-8">
        <Button
          onClick={() => setShowCreateComp(true)}
          className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-semibold px-6 py-3 rounded-xl"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Competition
        </Button>
        <Button
          onClick={() => setShowCreatePoll(true)}
          className="bg-gradient-to-r from-blue-400 to-purple-500 hover:from-blue-500 hover:to-purple-600 text-white font-semibold px-6 py-3 rounded-xl"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Poll
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-effect rounded-2xl p-6"
        >
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
            <Trophy className="w-6 h-6 mr-2 text-yellow-400" />
            Competitions
          </h2>
          
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {competitions.length === 0 ? (
              <div className="text-center py-8">
                <Trophy className="w-12 h-12 text-white/30 mx-auto mb-4" />
                <p className="text-white/60">No competitions created yet</p>
                <p className="text-white/40 text-sm">Create your first competition to get started!</p>
              </div>
            ) : (
              competitions.map((comp) => (
                <motion.div
                  key={comp.id}
                  whileHover={{ scale: 1.02 }}
                  className="glass-effect rounded-xl p-4 border border-white/10"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-white">{comp.title}</h3>
                    <span className="text-xs text-white/60 bg-white/10 px-2 py-1 rounded-full">
                      {comp.registrations?.length || 0} registered
                    </span>
                  </div>
                  <p className="text-white/70 text-sm mb-3 line-clamp-2">{comp.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-white/50">
                      Due: {new Date(comp.deadline).toLocaleDateString()}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedCompetition(comp)}
                        className="glass-effect border-white/30 text-white hover:bg-white/20"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      {comp.form_link && (
                        <Button
                          size="sm"
                          onClick={() => window.open(comp.form_link, '_blank')}
                          className="bg-green-500 hover:bg-green-600 text-white"
                        >
                          <ExternalLink className="w-4 h-4 mr-1" />
                          Form
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-effect rounded-2xl p-6"
        >
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
            <BarChart3 className="w-6 h-6 mr-2 text-blue-400" />
            Polls
          </h2>
          
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {polls.length === 0 ? (
              <div className="text-center py-8">
                <BarChart3 className="w-12 h-12 text-white/30 mx-auto mb-4" />
                <p className="text-white/60">No polls created yet</p>
                <p className="text-white/40 text-sm">Create your first poll to gather feedback!</p>
              </div>
            ) : (
              polls.map((poll) => (
                <motion.div
                  key={poll.id}
                  whileHover={{ scale: 1.02 }}
                  className="glass-effect rounded-xl p-4 border border-white/10"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-white">{poll.question}</h3>
                    <span className="text-xs text-white/60 bg-white/10 px-2 py-1 rounded-full">
                      {Object.keys(poll.votes || {}).length} votes
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-white/50">
                      Created: {new Date(poll.created_at).toLocaleDateString()}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedPoll(poll)}
                      className="glass-effect border-white/30 text-white hover:bg-white/20"
                    >
                      <Vote className="w-4 h-4 mr-1" />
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

      {selectedCompetition && (
        <CompetitionDetailsModal
          competition={selectedCompetition}
          onClose={() => setSelectedCompetition(null)}
        />
      )}

      {selectedPoll && (
        <PollResultsModal
          poll={selectedPoll}
          onClose={() => setSelectedPoll(null)}
        />
      )}
    </motion.div>
  );
};

export default StudentCouncilDashboard;
