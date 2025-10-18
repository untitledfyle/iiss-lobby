import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button'; // Reverted to original path
import { toast } from '@/components/ui/use-toast'; // Reverted to original path
import TargetCursor from '@/components/TargetCursor';
import { 
  Plus, 
  Trophy, 
  BarChart3, 
  Users, 
  Calendar,
  ExternalLink,
  Eye,
  Vote,
  Loader2,
  Image as ImageIcon,
  MessageSquare
} from 'lucide-react';
import CreateCompetitionModal from '@/components/CreateCompetitionModal'; // Reverted to original path
import CreatePollModal from '@/components/CreatePollModal'; // Reverted to original path
import CompetitionDetailsModal from '@/components/CompetitionDetailsModal'; // Reverted to original path
import PollResultsModal from '@/components/PollResultsModal'; // Reverted to original path
import { supabase } from '@/lib/supabaseClient'; // Reverted to original path
import AchievementsView from '@/components/StudentDashboard/AchievementsView';
import ForumView from '@/components/StudentDashboard/ForumView';
import Notifications from './Notifications';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const TeacherDashboard = ({ user }) => {
  const [competitions, setCompetitions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [forumPosts, setForumPosts] = useState([]);
  const [showCreateComp, setShowCreateComp] = useState(false);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState('competitions');
  const [emailDialog, setEmailDialog] = useState({ isOpen: false, competition: null, subject: '', html: '', minGrade: 7, maxGrade: 12, sending: false, sent: 0, total: 0 });

  const fetchCompetitions = async () => {
    // Select all columns, including the 'registrations' JSONB array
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

  const renderDescription = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const inline = (str) => {
      const parts = [];
      const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
      let lastIndex = 0; let m;
      while ((m = linkPattern.exec(str)) !== null) {
        if (m.index > lastIndex) parts.push(str.slice(lastIndex, m.index));
        parts.push(<a key={`m${m.index}`} href={m[2]} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{m[1]}</a>);
        lastIndex = m.index + m[0].length;
      }
      const remaining = str.slice(lastIndex);
      const codeSplit = remaining.split(/(`[^`]+`)/g);
      codeSplit.forEach((seg, i) => {
        if (/^`[^`]+`$/.test(seg)) parts.push(<code key={`c${i}`} className="bg-white/10 border border-white/20 px-1 py-0.5 rounded">{seg.slice(1, -1)}</code>);
        else {
          const boldSplit = seg.split(/(\*\*[^*]+\*\*)/g);
          boldSplit.forEach((bseg, j) => {
            if (/^\*\*[^*]+\*\*$/.test(bseg)) parts.push(<strong key={`b${i}-${j}`}>{bseg.slice(2, -2)}</strong>);
            else {
              const italicSplit = bseg.split(/(\*[^*]+\*)/g);
              italicSplit.forEach((iseg, k) => {
                if (/^\*[^*]+\*$/.test(iseg)) parts.push(<em key={`i${i}-${j}-${k}`}>{iseg.slice(1, -1)}</em>);
                else {
                  iseg.split(urlRegex).forEach((p, idx) => {
                    if (/^https?:\/\//.test(p)) parts.push(<a key={`u${i}-${j}-${k}-${idx}`} href={p} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{p}</a>);
                    else if (p) parts.push(<React.Fragment key={`t${i}-${j}-${k}-${idx}`}>{p}</React.Fragment>);
                  });
                }
              });
            }
          });
        }
      });
      return parts;
    };
    const lines = String(text).split(/\n+/);
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s+/, '')); i++; }
        blocks.push(<ul key={`ul${i}`} className="list-disc ml-6 mb-2">{items.map((it, idx) => (<li key={idx}>{inline(it)}</li>))}</ul>);
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+\.\s+/, '')); i++; }
        blocks.push(<ol key={`ol${i}`} className="list-decimal ml-6 mb-2">{items.map((it, idx) => (<li key={idx}>{inline(it)}</li>))}</ol>);
        continue;
      }
      blocks.push(<p key={`p${i}`} className="mb-2 break-words">{inline(line)}</p>);
      i++;
    }
    return blocks;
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
      toast({ title: 'Error fetching forum posts', description: error.message, variant: 'destructive' });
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
    if (user) {
      loadData();
    }
  }, [user]);

  const handleCreateCompetition = async (compData) => {
    const newComp = {
      title: compData.title,
      description: compData.description,
      deadline: compData.deadline,
      form_link: compData.form_link || null,
      category: compData.category,
      created_by: user.id,
      registrations: [] // Initialize with an empty array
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
      // Send notification to all students
      const { data: students } = await supabase.from('users').select('id').eq('role', 'student');
      if (students) {
        await supabase.from('notifications').insert(
          students.map(s => ({ user_id: s.id, message: `A new competition "${compData.title}" has been created!`, read: false }))
        );
      }
    }
  };

  const handleCreatePoll = async (pollData) => {
    const newPoll = {
      question: pollData.question,
      options: pollData.options,
      created_by: user.id,
      votes: {} // Initialize with an empty object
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
      // Send notification to all students
      const { data: students } = await supabase.from('users').select('id').eq('role', 'student');
      if (students) {
        await supabase.from('notifications').insert(
          students.map(s => ({ user_id: s.id, message: `A new poll "${pollData.question}" has been created!`, read: false }))
        );
      }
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

  const now = new Date();
  const activeCompetitionsOnly = (competitions || []).filter(c => new Date(c.deadline) > now);
  const totalRegistrations = competitions.reduce((acc, comp) => acc + (comp.registrations?.length || 0), 0);
  const totalVotesInPolls = polls.reduce((acc, poll) => acc + Object.keys(poll.votes || {}).length, 0);


  const stats = [
    {
      title: 'Active Competitions',
      value: activeCompetitionsOnly.length,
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
      title: 'Total Registrations',
      value: totalRegistrations,
      icon: Users,
      color: 'from-green-400 to-teal-500',
      targetTab: 'competitions'
    },
    {
      title: 'Total Votes (Polls)',
      value: totalVotesInPolls,
      icon: Vote,
      color: 'from-pink-400 to-red-500',
      targetTab: 'polls'
    }
  ];

  const handleDeleteForumPost = async (postId) => {
    const { error } = await supabase
      .from('forum_posts')
      .delete()
      .eq('id', postId);
    if (error) {
      toast({ title: 'Error deleting post', description: error.message, variant: 'destructive' });
    } else {
      setForumPosts(forumPosts.filter(p => p.id !== postId));
      toast({ title: 'Post Deleted!' });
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
      toast({ title: 'Error liking post', description: error.message, variant: 'destructive' });
    } else {
      setForumPosts(forumPosts.map(p => p.id === postId ? { ...p, likes: newLikes } : p));
    }
  };

  const handleSubmitForumPost = async (newPostContent, images = []) => {
    if (!newPostContent.trim() && images.length === 0) return false;
    const post = {
      content: newPostContent,
      author_name: user.name,
      author_id: user.id,
      likes: 0,
      replies: [],
      images: images
    };
    const { data, error } = await supabase
      .from('forum_posts')
      .insert([post])
      .select();
    if (error) {
      toast({ title: 'Error sharing post', description: error.message, variant: 'destructive' });
      return false;
    } else if (data) {
      setForumPosts([data[0], ...forumPosts]);
      toast({ title: 'Post Shared! ', description: 'Your thoughts have been shared with the community' });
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
          Teacher Dashboard
        </motion.h1>
        <motion.p
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-white/70"
        >
          Manage competitions, polls, and track student engagement
        </motion.p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass-effect rounded-2xl p-4 sm:p-6 card-hover cursor-pointer"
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
                <p className="text-xl sm:text-2xl font-bold text-white">{stat.value}</p>
              </div>
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center`}
                onClick={(e) => {
                  e.stopPropagation();
                  stat.targetTab && setActiveTab(stat.targetTab);
                }}
                role="button"
                aria-label={`${stat.title} icon`}
              >
                <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 mb-8">
        <Button
          onClick={() => setShowCreateComp(true)}
          className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-semibold px-4 py-2 sm:px-6 sm:py-3 rounded-xl text-sm sm:text-base"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
          Create Competition
        </Button>
        <Button
          onClick={() => setShowCreatePoll(true)}
          className="bg-gradient-to-r from-blue-400 to-purple-500 hover:from-blue-500 hover:to-purple-600 text-white font-semibold px-4 py-2 sm:px-6 sm:py-3 rounded-xl text-sm sm:text-base"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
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
        <Button
          variant={activeTab === 'achievements' ? 'secondary' : 'ghost'}
          onClick={() => setActiveTab('achievements')}
          className="flex items-center gap-2"
        >
          <ImageIcon size={20} /> Gallery
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Achievements Tab Content */}
        {activeTab === 'achievements' && (
          <div className="col-span-full">
            <AchievementsView isCouncil={true} />
          </div>
        )}

        {/* Forum Tab Content */}
        {activeTab === 'forum' && (
          <div className="col-span-full">
            <ForumView
              forumPosts={forumPosts}
              onSubmitPost={handleSubmitForumPost}
              onLikePost={handleLikeForumPost}
              onDeletePost={handleDeleteForumPost}
              isCouncil={true}
              currentUser={user}
            />
          </div>
        )}

        {activeTab === 'competitions' && (
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-effect rounded-2xl p-4 sm:p-6"
          >
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-6 flex items-center">
              <Trophy className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-yellow-400" />
              Competitions
            </h2>
            
            <div className="columns-2 gap-x-6 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {competitions.length === 0 ? (
                <div className="text-center py-8">
                  <Trophy className="w-10 h-10 sm:w-12 sm:h-12 text-white/30 mx-auto mb-4" />
                  <p className="text-white/60 text-sm sm:text-base">No competitions created yet</p>
                  <p className="text-white/40 text-xs sm:text-sm">Create your first competition to get started!</p>
                </div>
              ) : (
                [...competitions].sort((a,b)=>{
                  const now = new Date();
                  const aActive = new Date(a.deadline) > now;
                  const bActive = new Date(b.deadline) > now;
                  if (aActive !== bActive) return aActive ? -1 : 1;
                  return new Date(b.created_at) - new Date(a.created_at);
                }).map((comp) => (
                  <motion.div
                    key={comp.id}
                    whileHover={{ scale: 1.02 }}
                    className="glass-effect rounded-xl p-3 sm:p-4 border border-white/10 bg-white/20 backdrop-blur-xl text-white shadow inline-block align-top break-inside-avoid mb-4 w-full"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-white text-sm sm:text-base drop-shadow">{comp.title}</h3>
                      <span className="text-xs text-white/80 bg-white/10 px-2 py-1 rounded-full drop-shadow">
                        {comp.registrations?.length || 0} registered
                      </span>
                    </div>
                    <div className="text-white/80 text-xs sm:text-sm mb-3 line-clamp-2 [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] overflow-hidden drop-shadow">
                      {renderDescription(comp.description)}
                    </div>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <span className="text-xs text-white/60 drop-shadow">
                        Due: {new Date(comp.deadline).toLocaleDateString()}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedCompetition(comp)}
                          className="glass-effect border-gray-300 text-gray-900 hover:bg-gray-200 text-xs px-2 py-1"
                        >
                          <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteCompetition(comp.id)}
                          className="text-xs px-2 py-1"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'polls' && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-effect rounded-2xl p-4 sm:p-6"
          >
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-6 flex items-center">
              <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-blue-400" />
              Polls
            </h2>
            
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {polls.length === 0 ? (
                <div className="text-center py-8">
                  <BarChart3 className="w-10 h-10 sm:w-12 sm:h-12 text-white/30 mx-auto mb-4" />
                  <p className="text-white/60 text-sm sm:text-base">No polls created yet</p>
                  <p className="text-white/40 text-xs sm:text-sm">Create your first poll to gather feedback!</p>
                </div>
              ) : (
                polls.map((poll) => (
                  <motion.div
                    key={poll.id}
                    whileHover={{ scale: 1.02 }}
                    className="glass-effect rounded-xl p-3 sm:p-4 border border-white/10 bg-white/20 backdrop-blur-xl text-white shadow"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-white text-sm sm:text-base drop-shadow">{poll.question}</h3>
                      <span className="text-xs text-white/80 bg-white/10 px-2 py-1 rounded-full drop-shadow">
                        {Object.keys(poll.votes || {}).length} votes
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <span className="text-xs text-white/60 drop-shadow">
                        Created: {new Date(poll.created_at).toLocaleDateString()}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedPoll(poll)}
                        className="glass-effect border-gray-300 text-gray-900 hover:bg-gray-200 text-xs px-2 py-1"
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

      {/* CompetitionDetailsModal now receives the competition object which includes registrations */}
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

      <AlertDialog open={emailDialog.isOpen} onOpenChange={(open) => { if (!open) setEmailDialog({ isOpen: false, competition: null, subject: '', html: '', minGrade: 7, maxGrade: 12, sending: false, sent: 0, total: 0 }); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send Email to Grades</AlertDialogTitle>
            <AlertDialogDescription>{'Only teachers can send. Placeholders supported: {{name}}, {{grade}}, {{section}}, {{adminNo}}.'}</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm text-white/80 mb-1">Min Grade</label>
                <input type="number" value={emailDialog.minGrade} onChange={(e)=>setEmailDialog(v=>({...v,minGrade: Number(e.target.value)||0}))} className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white" min={1} max={12} />
              </div>
              <div>
                <label className="block text-sm text-white/80 mb-1">Max Grade</label>
                <input type="number" value={emailDialog.maxGrade} onChange={(e)=>setEmailDialog(v=>({...v,maxGrade: Number(e.target.value)||0}))} className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white" min={1} max={12} />
              </div>
            </div>
            <div>
              <label className="block text-sm text-white/80 mb-1">Subject</label>
              <input type="text" value={emailDialog.subject} onChange={(e)=>setEmailDialog(v=>({...v,subject: e.target.value}))} className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white" placeholder="Subject" />
            </div>
            <div>
              <label className="block text-sm text-white/80 mb-1">HTML</label>
              <textarea value={emailDialog.html} onChange={(e)=>setEmailDialog(v=>({...v,html: e.target.value}))} className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white h-40" placeholder="HTML with placeholders"></textarea>
            </div>
            {emailDialog.sending && (
              <div className="text-white/80 text-sm">Sending {emailDialog.sent} / {emailDialog.total}</div>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={emailDialog.sending}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={emailDialog.sending} onClick={async()=>{
              const minG = Number(emailDialog.minGrade)||0; const maxG = Number(emailDialog.maxGrade)||0;
              if (!emailDialog.subject.trim() || !emailDialog.html.trim()) { toast({ title: 'Missing fields', description: 'Subject and HTML are required', variant: 'destructive' }); return; }
              if (minG<=0 || maxG<=0 || minG>maxG) { toast({ title: 'Invalid grade range', description: 'Check min/max grades', variant: 'destructive' }); return; }
              try {
                setEmailDialog(v=>({...v,sending:true,sent:0,total:0}));
                const profRes = await supabase.from('profiles').select('id, display_name, grade, section').gte('grade', minG).lte('grade', maxG);
                if (profRes.error) throw profRes.error;
                const ids = (profRes.data||[]).map(p=>p.id);
                if (!ids.length) { toast({ title: 'No recipients', description: 'No profiles in this grade range', variant: 'destructive' }); setEmailDialog(v=>({...v,sending:false})); return; }
                const usersRes = await supabase.from('users').select('id, email, role').in('id', ids).eq('role','student');
                if (usersRes.error) throw usersRes.error;
                const profById = Object.fromEntries((profRes.data||[]).map(p=>[p.id,p]));
                const recipients = (usersRes.data||[]).filter(u=>/^[^@]+@iiss\.ae$/i.test(u.email)).map(u=>{
                  const p = profById[u.id]||{}; const m = (u.email||'').match(/^s(\d+)@iiss\.ae$/i); const adminNo = m?m[1]:''; return { email: u.email, name: p.display_name||u.email, grade: p.grade||'', section: p.section||'', adminNo };
                });
                if (!recipients.length) { toast({ title: 'No recipients', description: 'No matching student emails', variant: 'destructive' }); setEmailDialog(v=>({...v,sending:false})); return; }
                setEmailDialog(v=>({...v,total: recipients.length}));
                const url = import.meta.env.VITE_APPS_SCRIPT_URL; const token = import.meta.env.VITE_APPS_SCRIPT_TOKEN;
                if (!url || !token) { throw new Error('Missing Apps Script URL/token'); }
                const render = (tpl, data)=> tpl.replace(/{{\s*(\w+)\s*}}/g,(m,k)=> (data[k]??''));
                let sent = 0;
                for (const r of recipients) {
                  const html = render(emailDialog.html, r);
                  const res = await fetch(`${url}?token=${encodeURIComponent(token)}`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ to: r.email, subject: emailDialog.subject, html }) });
                  const j = await res.json().catch(()=>({ ok:false }));
                  sent += 1; setEmailDialog(v=>({...v,sent}));
                  if (!j.ok) { console.warn('send failed', r.email, j); }
                  await new Promise(rf=>setTimeout(rf, 200));
                }
                toast({ title: 'Emails sent', description: `Sent ${sent}/${recipients.length}` });
              } catch (e) {
                toast({ title: 'Send error', description: e.message||String(e), variant: 'destructive' });
              } finally {
                setEmailDialog({ isOpen: false, competition: null, subject: '', html: '', minGrade: 7, maxGrade: 12, sending: false, sent: 0, total: 0 });
              }
            }}>Send</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
};

export default TeacherDashboard;