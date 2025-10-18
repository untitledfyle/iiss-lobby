import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabaseClient';
import { toast } from '@/components/ui/use-toast';
import StudentStats from '@/components/StudentDashboard/StudentStats';
import StudentTabs from '@/components/StudentDashboard/StudentTabs';
import CompetitionsView from '@/components/StudentDashboard/CompetitionsView';
import PollsView from '@/components/StudentDashboard/PollsView';
import ForumView from '@/components/StudentDashboard/ForumView';
import AchievementsView from '@/components/StudentDashboard/AchievementsView';
import TargetCursor from '@/components/TargetCursor';
import { Loader2 } from 'lucide-react';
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

const StudentDashboard = ({ user }) => {
  const [competitions, setCompetitions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [forumPosts, setForumPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('competitions');
  const [loadingData, setLoadingData] = useState(true);
  const [registrationDialog, setRegistrationDialog] = useState({ isOpen: false, competition: null });
  const [registrationForm, setRegistrationForm] = useState({ isOpen: false, competition: null, fields: [], values: {} });
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, competition: null });
  const [likedPosts, setLikedPosts] = useState({}); // per-session like guard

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

  // Fetch user's profile defaults and build common values
  const getProfileDefaults = async () => {
    let profile = null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name, grade, section')
        .eq('id', user.id)
        .single();
      if (!error) profile = data;
    } catch (e) {
      // ignore
    }
    const displayName = profile?.display_name || user.name || user.email || '';
    const grade = profile?.grade || '';
    const section = profile?.section || '';
    const gradeSection = `${grade}${grade && section ? ' - ' : ''}${section}`.trim();
    // Extract Admin No from email pattern s<digits>@iiss.ae
    let adminNo = '';
    if (typeof user.email === 'string') {
      const m = user.email.match(/^s(\d+)@iiss\.ae$/i);
      if (m) adminNo = m[1];
    }
    return { displayName, grade, section, gradeSection, adminNo };
  };

  // Map defaults into a values object keyed by label
  const buildPrefilledValues = async (fields) => {
    const { displayName, grade, section, gradeSection, adminNo } = await getProfileDefaults();
    const values = {};
    (fields || []).forEach((field) => {
      const label = (field?.label || '').toString().trim();
      const lower = label.toLowerCase();
      if (!label) return;
      if (['name', 'full name'].includes(lower) || lower.includes('name')) values[label] = displayName;
      else if (lower === 'grade') values[label] = grade;
      else if (lower === 'section') values[label] = section;
      else if (lower === 'grade section' || lower === 'grade-section') values[label] = gradeSection;
      else if (lower === 'admin no' || lower === 'admin number' || (lower.includes('admin') && (lower.includes('no') || lower.includes('number')))) values[label] = adminNo;
      else values[label] = '';
    });
    return values;
  };

  const handleRegisterForCompetition = async (comp) => {
    const compToUpdate = competitions.find(c => c.id === comp.id);
    if (!compToUpdate) return;

    // Check if already registered
    if (compToUpdate.registrations?.some(reg => reg.user_id === user.id)) {
      toast({ title: "Already Registered", description: "You are already registered for this competition.", variant: "destructive" });
      return;
    }

    // Check if deadline has passed
    if (new Date(compToUpdate.deadline) < new Date()) {
      toast({ title: "Registration Closed", description: "The registration deadline for this competition has passed.", variant: "destructive" });
      return;
    }

    // Determine fields to show (custom or default), then open required form
    const fields = (compToUpdate.registration_fields && compToUpdate.registration_fields.length > 0)
      ? compToUpdate.registration_fields
      : [
          { label: 'Name', type: 'text' },
          { label: 'Admin No', type: 'text' },
          { label: 'Grade', type: 'text' },
          { label: 'Section', type: 'text' },
        ];
    const values = await buildPrefilledValues(fields);
    setRegistrationForm({
      isOpen: true,
      competition: compToUpdate,
      fields,
      values
    });
    return;
  };

  const handleConfirmRegistration = async () => {
    const competition = registrationDialog.competition;
    if (!competition) return;
    const { displayName } = await getProfileDefaults();

    const newRegistration = {
      user_id: user.id,
      user_name: displayName || user.name,
      user_email: user.email,
      registered_at: new Date().toISOString(),
      details: {}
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
    setRegistrationDialog({ isOpen: false, competition: null });
  };

  const handleRegistrationFormSubmit = async () => {
    const competition = registrationForm.competition;
    if (!competition) return;
    // Validate all fields are filled
    const emptyKey = Object.entries(registrationForm.values).find(([k, v]) => !String(v || '').trim());
    if (emptyKey) {
      toast({ title: "Missing Required Field", description: `Please fill "${emptyKey[0]}" before submitting.`, variant: "destructive" });
      return;
    }
    const { displayName } = await getProfileDefaults();
    // Prefer the form 'Name' field if present, else displayName, else user.name
    const nameFieldKey = Object.keys(registrationForm.values).find(k => k.toLowerCase() === 'name' || k.toLowerCase() === 'full name' || k.toLowerCase().includes('name'));
    const resolvedName = (nameFieldKey ? registrationForm.values[nameFieldKey] : '') || displayName || user.name;

    const newRegistration = {
      user_id: user.id,
      user_name: resolvedName,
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

  const handleSubmitForumPost = async (newPostContent, images = []) => {
    if (!newPostContent.trim()) return false;
    
    const post = {
      content: newPostContent,
      images,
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

  const handleLikePost = async (postId) => {
    if (likedPosts[postId]) return; // already liked this session
    setLikedPosts(prev => ({ ...prev, [postId]: true }));

    try {
      const { data, error } = await supabase.rpc('like_forum_post', { p_post_id: postId });
      if (error) throw error;
      // data may be single row or array depending on supabase-js; normalize
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) return;
      const newLikes = row.likes;
      setForumPosts(forumPosts.map(p => p.id === postId ? { ...p, likes: newLikes } : p));
    } catch (err) {
      setLikedPosts(prev => ({ ...prev, [postId]: false }));
      toast({ title: 'Error liking post', description: err.message, variant: 'destructive' });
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
    setDeleteDialog({ isOpen: false, competition: null });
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
      <TargetCursor targetSelector="button, [role='button'], .card-hover, .cursor-pointer, a" />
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
        onGoToCompetitions={() => setActiveTab('competitions')}
        onGoToPolls={() => setActiveTab('polls')}
        onGoToForum={() => setActiveTab('forum')}
        onGoToRegistrations={() => setActiveTab('competitions')}
      />

      <StudentTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'competitions' && (
          (() => {
            const canManage = user?.role === 'student-council' || user?.role === 'admin';
            const now = new Date();
            const activeCompetitions = (competitions || []).filter(c => new Date(c.deadline) > now);
            return (
              <CompetitionsView 
                competitions={activeCompetitions} 
                user={user} 
                onRegister={handleRegisterForCompetition} 
                onDelete={canManage ? ((comp) => setDeleteDialog({ isOpen: true, competition: comp })) : undefined}
              />
            );
          })()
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
            currentUser={user}
            isCouncil={user?.role === 'student-council' || user?.role === 'admin'}
          />
        )}
        {activeTab === 'achievements' && (
          <AchievementsView isCouncil={false} />
        )}
      </motion.div>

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
              onClick={handleConfirmRegistration}
              className="bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white"
            >
              Confirm Registration
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog 
        open={deleteDialog.isOpen} 
        onOpenChange={(isOpen) => {
          if (!isOpen) setDeleteDialog({ isOpen: false, competition: null });
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteDialog.competition && (
                <>Are you sure you want to delete "{deleteDialog.competition.title}"? This action cannot be undone.</>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteCompetition(deleteDialog.competition.id)}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              Delete Competition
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
                <button 
                  type="button" 
                  onClick={() => setRegistrationForm({ isOpen: false, competition: null, fields: [], values: {} })} 
                  className="px-4 py-2 bg-white/30 text-white rounded hover:bg-white/40"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded font-semibold hover:from-yellow-500 hover:to-orange-600 shadow"
                >
                  Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default StudentDashboard;
