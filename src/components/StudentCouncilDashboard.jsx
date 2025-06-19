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
  ShieldCheck,
  MessageSquare
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import CreateCompetitionModal from '@/components/CreateCompetitionModal';
import CreatePollModal from '@/components/CreatePollModal';
import CompetitionDetailsModal from '@/components/CompetitionDetailsModal';
import PollResultsModal from '@/components/PollResultsModal';
import PollCard from '@/components/PollCard';
import { supabase } from '@/lib/supabaseClient';
import ForumView from '@/components/StudentDashboard/ForumView';

const StudentCouncilDashboard = ({ user }) => {
  const [competitions, setCompetitions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [showCreateComp, setShowCreateComp] = useState(false);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [showEditComp, setShowEditComp] = useState(false);
  const [showEditPoll, setShowEditPoll] = useState(false);
  const [editingCompetition, setEditingCompetition] = useState(null);
  const [editingPoll, setEditingPoll] = useState(null);
  const [forumPosts, setForumPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('competitions');
  const [registrationDialog, setRegistrationDialog] = useState({ isOpen: false, competition: null });
  const [registrationForm, setRegistrationForm] = useState({ isOpen: false, competition: null, fields: [], values: {} });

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

  const handleCreateCompetition = async (compData) => {
    const newComp = {
      ...compData,
      created_by: user.id,
      registrations: [],
      registration_fields: compData.registration_fields || []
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

  const handleEditCompetition = async (compData) => {
    const { data, error } = await supabase
      .from('competitions')
      .update(compData)
      .eq('id', editingCompetition.id)
      .select();
    if (error) {
      toast({ title: "Error updating competition", description: error.message, variant: "destructive" });
    } else if (data) {
      setCompetitions(competitions.map(c => c.id === editingCompetition.id ? data[0] : c));
      toast({ title: "Competition Updated!", description: `${compData.title} has been updated.` });
      setShowEditComp(false);
      setEditingCompetition(null);
    }
  };

  const handleDeleteCompetition = async (compId) => {
    const { error } = await supabase
      .from('competitions')
      .delete()
      .eq('id', compId);
    if (error) {
      toast({ title: "Error deleting competition", description: error.message, variant: "destructive" });
    } else {
      setCompetitions(competitions.filter(c => c.id !== compId));
      toast({ title: "Competition Deleted!" });
    }
  };

  const handleRegisterForCompetition = async (compId) => {
    const competition = competitions.find(c => c.id === compId);
    if (!competition) return;
    if (new Date(competition.deadline) < new Date()) {
      toast({ title: "Registration Closed", description: "The registration deadline for this competition has passed.", variant: "destructive" });
      return;
    }
    if (competition.registrations?.some(reg => reg.user_id === user.id)) {
      toast({ title: "Already Registered", description: "You are already registered for this competition.", variant: "destructive" });
      return;
    }
    if (competition.registration_fields && competition.registration_fields.length > 0) {
      setRegistrationForm({
        isOpen: true,
        competition,
        fields: competition.registration_fields,
        values: competition.registration_fields.reduce((acc, f) => ({ ...acc, [f.label]: '' }), {})
      });
      return;
    }
    setRegistrationDialog({ isOpen: true, competition });
  };

  const handleRegistrationFormSubmit = async () => {
    const competition = registrationForm.competition;
    if (!competition) return;
    const newRegistration = {
      user_id: user.id,
      user_email: user.email,
      registered_at: new Date().toISOString(),
      details: registrationForm.values
    };
    const updatedRegistrations = [...(competition.registrations || []), newRegistration];
    const { error } = await supabase
      .from('competitions')
      .update({ registrations: updatedRegistrations })
      .eq('id', competition.id);
    if (error) {
      toast({ title: "Registration Error", description: error.message, variant: "destructive" });
    } else {
      setCompetitions(competitions.map(c => c.id === competition.id ? { ...c, registrations: updatedRegistrations } : c));
      toast({ title: "Successfully Registered! 🎉", description: "You have been registered for the competition." });
      if (competition.form_link) {
        window.open(competition.form_link, '_blank');
      }
    }
    setRegistrationForm({ isOpen: false, competition: null, fields: [], values: {} });
  };

  const handleEditPoll = async (pollData) => {
    const { data, error } = await supabase
      .from('polls')
      .update(pollData)
      .eq('id', editingPoll.id)
      .select();
    if (error) {
      toast({ title: "Error updating poll", description: error.message, variant: "destructive" });
    } else if (data) {
      setPolls(polls.map(p => p.id === editingPoll.id ? data[0] : p));
      toast({ title: "Poll Updated!", description: `${pollData.question} has been updated.` });
      setShowEditPoll(false);
      setEditingPoll(null);
    }
  };

  const handleDeletePoll = async (pollId) => {
    const { error } = await supabase
      .from('polls')
      .delete()
      .eq('id', pollId);
    if (error) {
      toast({ title: "Error deleting poll", description: error.message, variant: "destructive" });
    } else {
      setPolls(polls.filter(p => p.id !== pollId));
      toast({ title: "Poll Deleted!" });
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
      toast({ title: "Vote Recorded! 📊", description: "Thank you for participating in the poll" });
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

  const handleDeleteForumPost = async (postId) => {
    const { error } = await supabase
      .from('forum_posts')
      .delete()
      .eq('id', postId);
    if (error) {
      toast({ title: "Error deleting post", description: error.message, variant: "destructive" });
    } else {
      setForumPosts(forumPosts.filter(p => p.id !== postId));
      toast({ title: "Post Deleted!" });
    }
  };

  const handleLikeForumPost = async (postId) => {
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

  const handleSubmitForumPost = async (newPostContent) => {
    if (!newPostContent.trim()) return false;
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
      return false;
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

      <div className="mb-8 flex gap-4">
        <Button
          variant={activeTab === 'competitions' ? 'secondary' : 'ghost'}
          onClick={() => setActiveTab('competitions')}
          className="flex items-center gap-2"
        >
          <Trophy size={20} /> Competitions
        </Button>
        <Button
          variant={activeTab === 'polls' ? 'secondary' : 'ghost'}
          onClick={() => setActiveTab('polls')}
          className="flex items-center gap-2"
        >
          <Vote size={20} /> Polls
        </Button>
        <Button
          variant={activeTab === 'forum' ? 'secondary' : 'ghost'}
          onClick={() => setActiveTab('forum')}
          className="flex items-center gap-2"
        >
          <MessageSquare size={20} /> Forum
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {activeTab === 'competitions' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {competitions.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Trophy className="w-16 h-16 text-white/30 mx-auto mb-4" />
                <p className="text-white/60 text-lg">No competitions created yet</p>
                <p className="text-white/40">Create your first competition to get started!</p>
              </div>
            ) : (
              competitions.map((comp) => {
                const isExpired = new Date(comp.deadline) < new Date();
                return (
                  <motion.div
                    key={comp.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }}
                    className="glass-effect rounded-2xl p-6 card-hover bg-white/20 backdrop-blur-xl text-white shadow border border-white/20"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center`}>
                          <Trophy className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white drop-shadow">{comp.title}</h3>
                          <span className="inline-block bg-white/10 text-white/80 px-2 py-1 rounded-full text-xs capitalize drop-shadow">
                            {comp.category}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs text-white/80 bg-white/10 px-2 py-1 rounded-full drop-shadow">
                        {comp.registrations?.length || 0} registered
                      </span>
                    </div>
                    <p className="text-white/80 mb-4 line-clamp-3 drop-shadow">{comp.description}</p>
                    <div className="flex items-center space-x-4 text-white/60 text-sm mb-6 drop-shadow">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>Due: {new Date(comp.deadline).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => { setEditingCompetition(comp); setShowEditComp(true); }}
                        className="glass-effect border-white/30 text-white hover:bg-white/20"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteCompetition(comp.id)}
                      >
                        Delete
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleRegisterForCompetition(comp.id)}
                        className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white"
                      >
                        Register
                      </Button>
                    </div>
                    {isExpired && (
                      <p className="text-red-400 text-sm mt-2 text-center drop-shadow">
                        Registration deadline has passed
                      </p>
                    )}
                  </motion.div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'polls' && (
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
                  <div key={poll.id} className="relative">
                    <PollCard poll={poll} user={user} onVote={handleVoteInPoll} />
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" variant="outline" onClick={() => { setEditingPoll(poll); setShowEditPoll(true); }}>
                        Edit
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDeletePoll(poll.id)}>
                        Delete
                      </Button>
                      <Button size="sm" onClick={() => setSelectedPoll(poll)}>
                        View Results
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'forum' && (
          <ForumView
            forumPosts={forumPosts}
            onSubmitPost={handleSubmitForumPost}
            onLikePost={handleLikeForumPost}
            onDeletePost={handleDeleteForumPost}
            isCouncil={true}
            currentUser={user}
          />
        )}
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

      {showEditComp && (
        <CreateCompetitionModal
          isOpen={showEditComp}
          onClose={() => { setShowEditComp(false); setEditingCompetition(null); }}
          onSubmit={handleEditCompetition}
          initialData={editingCompetition}
          isEdit={true}
        />
      )}

      {showEditPoll && (
        <CreatePollModal
          isOpen={showEditPoll}
          onClose={() => { setShowEditPoll(false); setEditingPoll(null); }}
          onSubmit={handleEditPoll}
          initialData={editingPoll}
          isEdit={true}
        />
      )}

      <AlertDialog 
        open={registrationDialog.isOpen} 
        onOpenChange={(isOpen) => {
          if (!isOpen) setRegistrationDialog({ isOpen: false, competition: null });
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Registration</AlertDialogTitle>
            <AlertDialogDescription>
              {registrationDialog.competition && (
                <>
                  Are you sure you want to register for "{registrationDialog.competition.title}"?
                  {registrationDialog.competition.form_link && (
                    <p className="mt-2">
                      After registration, you'll be redirected to the registration form to provide additional details.
                    </p>
                  )}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => setRegistrationDialog({ isOpen: false, competition: null })}
              className="bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white"
            >
              Confirm Registration
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {registrationForm.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-effect bg-white/20 backdrop-blur-xl rounded-xl p-8 w-full max-w-md shadow-xl border border-white/30">
            <h2 className="text-xl font-bold mb-4 text-white drop-shadow">Competition Registration</h2>
            <form onSubmit={e => { e.preventDefault(); handleRegistrationFormSubmit(); }} className="space-y-4">
              {registrationForm.fields.map((field, idx) => (
                <div key={idx}>
                  <label className="block text-white mb-1 font-medium drop-shadow">{field.label}</label>
                  <input
                    type={field.type}
                    value={registrationForm.values[field.label] || ''}
                    onChange={e => setRegistrationForm({
                      ...registrationForm,
                      values: { ...registrationForm.values, [field.label]: e.target.value }
                    })}
                    className="w-full border rounded p-2 bg-white/80 text-gray-900 focus:ring-2 focus:ring-blue-500 placeholder-gray-700"
                    required
                  />
                </div>
              ))}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setRegistrationForm({ isOpen: false, competition: null, fields: [], values: {} })} className="px-4 py-2 bg-white/30 text-white rounded hover:bg-white/40">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded font-semibold hover:from-yellow-500 hover:to-orange-600 shadow">Register</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default StudentCouncilDashboard;
