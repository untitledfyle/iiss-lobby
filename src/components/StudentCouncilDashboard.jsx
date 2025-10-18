import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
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
  ShieldCheck,
  MessageSquare,
  CheckCircle,
  ImageIcon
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
import CompetitionsView from '@/components/StudentDashboard/CompetitionsView';
import CompetitionCard from '@/components/CompetitionCard';
import AchievementsView from '@/components/StudentDashboard/AchievementsView';
import Notifications from './Notifications';

const StudentCouncilDashboard = ({ user }) => {
  const [competitions, setCompetitions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [showCreateComp, setShowCreateComp] = useState(false);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [showEditComp, setShowEditComp] = useState(false);
  const [editingCompetition, setEditingCompetition] = useState(null);
  const [forumPosts, setForumPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('competitions');
  const [registrationDialog, setRegistrationDialog] = useState({ isOpen: false, competition: null, action: null });
  const [registrationForm, setRegistrationForm] = useState({ isOpen: false, competition: null, fields: [], values: {} });
  const masonryContainerRef = useRef(null);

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
      const now = new Date();
      const sorted = (data || []).slice().sort((a, b) => {
        const aActive = new Date(a.deadline) > now;
        const bActive = new Date(b.deadline) > now;
        if (aActive !== bActive) return aActive ? -1 : 1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
      setCompetitions(sorted);
    }
  };

  // Storage bucket for competition attachments
  const COMP_BUCKET = 'forum';
  const generateUniqueKey = (file) => {
    const ext = (file.name || '').split('.').pop() || 'bin';
    const rand = Math.random().toString(36).slice(2, 8);
    return `competitions/${Date.now()}_${rand}.${ext}`;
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

  // Masonry grid: compute row spans based on item heights to remove gaps
  useEffect(() => {
    const container = masonryContainerRef.current;
    if (!container) return;
    const cs = getComputedStyle(container);
    const rowGap = parseFloat(cs.getPropertyValue('row-gap') || '0') || 0;
    const rowHeight = 2; // matches auto-rows-[2px]

    const resize = (item) => {
      const content = item.querySelector('[data-masonry-content]');
      const height = (content?.offsetHeight || item.offsetHeight || 0) + 1; // fudge 1px
      const span = Math.ceil((height + rowGap) / (rowHeight + rowGap));
      item.style.gridRowEnd = `span ${span}`;
    };

    const items = Array.from(container.querySelectorAll('[data-masonry-item]'));
    const measureAll = () => items.forEach(resize);
    // measure now, next frame, and after short delay to catch async content
    measureAll();
    requestAnimationFrame(measureAll);
    const t = setTimeout(measureAll, 120);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target.closest('[data-masonry-item]') || entry.target;
        if (el && container.contains(el)) resize(el);
      }
    });
    items.forEach((it) => {
      ro.observe(it);
      const content = it.querySelector('[data-masonry-content]');
      if (content) ro.observe(content);
      content?.querySelectorAll('img, video, iframe').forEach((media) => ro.observe(media));
    });

    const onWindowResize = () => measureAll();
    window.addEventListener('resize', onWindowResize);

    return () => {
      window.removeEventListener('resize', onWindowResize);
      clearTimeout(t);
      ro.disconnect();
    };
  }, [competitions, activeTab]);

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

  const handleCreateCompetition = async (compData) => {
    try {
      // Upload attachments if present
      const files = Array.from(compData.attachmentsFiles || []);
      const uploaded = [];
      if (files.length > 0) {
        // Ensure session exists for storage
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData?.session) {
          toast({ title: 'Not signed in', description: 'Please sign in again and retry the upload.', variant: 'destructive' });
          return;
        }
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const key = generateUniqueKey(file);
          const { data: up, error: upErr } = await supabase.storage.from(COMP_BUCKET).upload(key, file, { cacheControl: '3600', upsert: false });
          if (upErr) {
            throw new Error(`Attachment upload failed: ${upErr.message}`);
          }
          const path = up?.path || key;
          const { data: pub } = supabase.storage.from(COMP_BUCKET).getPublicUrl(path);
          const url = pub?.publicUrl;
          if (!url) {
            const { data: signed, error: sErr } = await supabase.storage.from(COMP_BUCKET).createSignedUrl(path, 60 * 60 * 24 * 30);
            if (sErr) throw new Error('Failed generating attachment URL');
            uploaded.push({ name: file.name, size: file.size, type: file.type, url: signed.signedUrl });
          } else {
            uploaded.push({ name: file.name, size: file.size, type: file.type, url });
          }
        }
      }

      const { attachmentsFiles: _omit, ...base } = compData || {};
      const newComp = {
        ...base,
        attachments: uploaded,
        created_by: user.id,
        registrations: [],
        registration_fields: compData.registration_fields || []
      };

      const { data, error } = await supabase
        .from('competitions')
        .insert([newComp])
        .select();

      if (error) {
        throw error;
      }

      if (data) {
        const now = new Date();
        const next = [data[0], ...competitions].slice().sort((a, b) => {
          const aActive = new Date(a.deadline) > now;
          const bActive = new Date(b.deadline) > now;
          if (aActive !== bActive) return aActive ? -1 : 1;
          return new Date(b.created_at) - new Date(a.created_at);
        });
        setCompetitions(next);
        toast({
          title: 'Competition Created! 🏆',
          description: `${compData.title} has been created successfully`,
        });
        try{
          const minGrade = compData?.grade_range?.min ?? 1;
          const maxGrade = compData?.grade_range?.max ?? 12;
          const { data, error } = await supabase.functions.invoke('notify-competition', {
            body: {
              minGrade,
              maxGrade,
              title: compData.title,
              url: `${window.location.origin}`
            }
          });
          if (error) {
            console.error('Error calling notify-competition:', error);
          } else {
            console.log('Email notification sent:', data);
          }
        } catch (e) {
          console.error('Exception in notify-competition:', e);
          // Non-blocking: competition creation succeeded even if notification fails
        }
      }
    } catch (err) {
      toast({ title: 'Error creating competition', description: err.message || 'Failed to create competition', variant: 'destructive' });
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
    // Ensure we don't send transient UI-only fields
    const { attachmentsFiles: _omit, ...payload } = compData || {};
    const { data, error } = await supabase
      .from('competitions')
      .update(payload)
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
      console.error('Supabase delete error:', error);
      toast({ title: "Error deleting competition", description: error.message, variant: "destructive" });
    } else {
      setCompetitions(competitions.filter(c => c.id !== compId));
      toast({ title: "Competition Deleted!" });
    }
  };

  const handleRegisterForCompetition = async (compId) => {
    const competition = competitions.find(c => c.id === compId);
    if (!competition) return;
    
    // Check if registration deadline has passed
    if (new Date(competition.deadline) < new Date()) {
      toast({ title: "Registration Closed", description: "The registration deadline for this competition has passed.", variant: "destructive" });
      return;
    }
    
    // Check if user is already registered
    if (competition.registrations?.some(reg => reg.user_id === user.id)) {
      toast({ title: "Already Registered", description: "You are already registered for this competition.", variant: "destructive" });
      return;
    }
    
    // Check grade eligibility
    const userGrade = user.grade || 12; // Default to 12 if grade is not set
    const gradeRange = competition.grade_range || { min: 1, max: 12 };
    
    if (userGrade < gradeRange.min || userGrade > gradeRange.max) {
      toast({ 
        title: "Grade Not Eligible", 
        description: `This competition is only open to students in grades ${gradeRange.min}-${gradeRange.max}. You are in grade ${userGrade}.`, 
        variant: "destructive" 
      });
      return;
    }
    
    // Determine fields to show (custom or default), then open required form
    const fields = (competition.registration_fields && competition.registration_fields.length > 0)
      ? competition.registration_fields
      : [
          { label: 'Name', type: 'text' },
          { label: 'Admin No', type: 'text' },
          { label: 'Grade', type: 'text' },
          { label: 'Section', type: 'text' },
        ];
    const values = await buildPrefilledValues(fields);
    setRegistrationForm({
      isOpen: true,
      competition,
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
    setRegistrationDialog({ isOpen: false, competition: null, action: null });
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
      toast({ title: "Vote Recorded! 📊", description: "Thank you for participating in the poll" });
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
  const now = new Date();
  const activeCompetitionsOnly = (competitions || []).filter(c => new Date(c.deadline) > now);
  const totalRegistrations = competitions.reduce((acc, comp) => acc + (comp.registrations?.length || 0), 0);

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
      title: 'Council Member',
      value: user.name.split(' ')[0],
      icon: ShieldCheck,
      color: 'from-pink-400 to-red-500'
    }
  ];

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

  const renderDescription = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const inline = (str) => {
      const parts = [];
      let remaining = str;
      // links: [text](url)
      const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
      let lastIndex = 0;
      let m;
      while ((m = linkPattern.exec(str)) !== null) {
        if (m.index > lastIndex) parts.push(str.slice(lastIndex, m.index));
        parts.push(
          <a key={`m${m.index}`} href={m[2]} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{m[1]}</a>
        );
        lastIndex = m.index + m[0].length;
      }
      remaining = str.slice(lastIndex);
      // code `code`
      const codeSplit = remaining.split(/(`[^`]+`)/g);
      codeSplit.forEach((seg, i) => {
        if (/^`[^`]+`$/.test(seg)) {
          parts.push(<code key={`c${i}`} className="bg-white/10 border border-white/20 px-1 py-0.5 rounded text-white/90">{seg.slice(1, -1)}</code>);
        } else {
          // bold then italic
          const boldSplit = seg.split(/(\*\*[^*]+\*\*)/g);
          boldSplit.forEach((bseg, j) => {
            if (/^\*\*[^*]+\*\*$/.test(bseg)) {
              parts.push(<strong key={`b${i}-${j}`}>{bseg.slice(2, -2)}</strong>);
            } else {
              const italicSplit = bseg.split(/(\*[^*]+\*)/g);
              italicSplit.forEach((iseg, k) => {
                if (/^\*[^*]+\*$/.test(iseg)) {
                  parts.push(<em key={`i${i}-${j}-${k}`}>{iseg.slice(1, -1)}</em>);
                } else {
                  // autolink remaining urls
                  iseg.split(urlRegex).forEach((p, idx) => {
                    if (/^https?:\/\//.test(p)) {
                      parts.push(
                        <a key={`u${i}-${j}-${k}-${idx}`} href={p} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{p}</a>
                      );
                    } else if (p) {
                      parts.push(<React.Fragment key={`t${i}-${j}-${k}-${idx}`}>{p}</React.Fragment>);
                    }
                  });
                }
              });
            }
          });
        }
      });
      return parts;
    };
    // block parsing for lists
    const lines = String(text).split(/\n+/);
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
          i++;
        }
        blocks.push(
          <ul key={`ul${i}`} className="list-disc ml-6 mb-2">
            {items.map((it, idx) => (
              <li key={idx}>{inline(it)}</li>
            ))}
          </ul>
        );
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
          i++;
        }
        blocks.push(
          <ol key={`ol${i}`} className="list-decimal ml-6 mb-2">
            {items.map((it, idx) => (
              <li key={idx}>{inline(it)}</li>
            ))}
          </ol>
        );
        continue;
      }
      blocks.push(<p key={`p${i}`} className="mb-2 break-words">{inline(line)}</p>);
      i++;
    }
    return blocks;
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
      toast({ title: "Error sharing post", description: error.message, variant: "destructive" });
      return false;
    } else if (data) {
      setForumPosts([data[0], ...forumPosts]);
      toast({
        title: "Post Shared! ",
        description: "Your thoughts have been shared with the community",
      });
      return true;
    }
    return false;
  };

  // Active-first ordering for competitions
  const sortedCompetitions = [...competitions].sort((a, b) => {
    const na = new Date(a.deadline);
    const nb = new Date(b.deadline);
    const aActive = na > new Date();
    const bActive = nb > new Date();
    if (aActive !== bActive) return aActive ? -1 : 1;
    return new Date(b.created_at) - new Date(a.created_at);
  });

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
      className="py-6 w-full px-4 sm:px-6 lg:px-8"
    >
      <TargetCursor targetSelector="button, [role='button'], .card-hover, .cursor-pointer, a" />
      <div className="mb-8 flex items-center justify-between">
        <div>
          <motion.h1
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="text-3xl sm:text-4xl font-bold text-white mb-2 flex items-center"
          >
            <ShieldCheck className="w-10 h-10 mr-3 text-indigo-400" />
            Student Council Dashboard
          </motion.h1>
          <motion.p
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-white/70"
          >
            Manage competitions, polls, forum, and achievements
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
                className={`w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center`}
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
        <Button
          variant={activeTab === 'achievements' ? 'secondary' : 'ghost'}
          onClick={() => setActiveTab('achievements')}
          className="flex items-center gap-2"
        >
          <ImageIcon size={20} /> Gallery
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {activeTab === 'competitions' && (
          <div className="col-span-full">
            <div className="columns-2 gap-x-6 w-full">
              {competitions.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <Trophy className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <p className="text-white/60 text-lg">No competitions available</p>
                  <p className="text-white/40">Check back later for new competitions!</p>
                </div>
              ) : (
                sortedCompetitions.map((comp) => (
                  <motion.div
                    key={comp.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }}
                    className="glass-effect rounded-2xl p-6 card-hover w-full inline-block align-top break-inside-avoid mb-6"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 bg-gradient-to-r ${
                          comp.category === 'academic' ? 'from-blue-400 to-blue-600' :
                          comp.category === 'sports' ? 'from-green-400 to-green-600' :
                          comp.category === 'arts' ? 'from-purple-400 to-purple-600' :
                          comp.category === 'technology' ? 'from-orange-400 to-orange-600' :
                          'from-gray-400 to-gray-600'
                        } rounded-xl flex items-center justify-center`}>
                          <Trophy className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white">{comp.title}</h3>
                          <span className="inline-block bg-white/10 border border-white/20 text-white/80 px-2 py-1 rounded-full text-xs capitalize">
                            {comp.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-white/80 mb-4">
                      {renderDescription(comp.description)}
                    </div>

                    <div className="flex items-center space-x-4 text-white/60 text-sm mb-6">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>Due: {new Date(comp.deadline).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{comp.registrations?.length || 0} registered</span>
                      </div>
                      <span className="bg-white/10 border border-white/20 text-white/70 px-2 py-1 rounded-full text-xs">
                        Grades {comp.grade_range?.min || 1}-{comp.grade_range?.max || 12}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        onClick={() => handleRegisterForCompetition(comp.id)}
                        disabled={new Date(comp.deadline) < new Date()}
                        className={`flex-1 font-semibold py-2 rounded-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.15)] focus:ring-2 focus:ring-black/30 ${
                          new Date(comp.deadline) < new Date()
                            ? 'bg-gray-600/40 cursor-not-allowed text-white/60 border border-white/15'
                            : 'bg-white text-black hover:bg-black hover:text-white'
                        }`}
                      >
                        {new Date(comp.deadline) < new Date() ? 'Expired' : 'Register'}
                      </Button>
                      <Button onClick={() => setSelectedCompetition(comp)} variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-xl transition-all duration-300">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => {
                          const isExpired = new Date(comp.deadline) < new Date();
                          if (isExpired) {
                            toast({ title: 'Competition Expired', description: 'You cannot edit a competition after it has expired.', variant: 'destructive' });
                            return;
                          }
                          setEditingCompetition(comp);
                          setShowEditComp(true);
                        }}
                        variant="outline"
                        className="border-white/30 text-white hover:bg-white/10 rounded-xl transition-all duration-300"
                      >
                        Edit
                      </Button>
                      <Button onClick={() => setRegistrationDialog({ isOpen: true, competition: comp, action: 'delete' })} variant="destructive" className="bg-red-500 hover:bg-red-600 text-white rounded-lg">
                        Delete
                      </Button>
                    </div>

                    {new Date(comp.deadline) < new Date() && (
                      <p className="text-red-400 text-sm mt-2 text-center">Registration deadline has passed</p>
                    )}
                  </motion.div>
                ))
              )}
            </div>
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
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-6 w-full">
              {polls.length === 0 ? (
                <div className="col-span-full text-center py-8">
                  <BarChart3 className="w-12 h-12 text-white/30 mx-auto mb-4" />
                  <p className="text-white/60">No polls created yet</p>
                  <p className="text-white/40 text-sm">Create your first poll to gather feedback!</p>
                </div>
              ) : (
                polls.map((poll) => (
                  <motion.div
                    key={poll.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }}
                    className="glass-effect rounded-2xl p-6 card-hover w-full flex flex-col h-full"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-xl flex items-center justify-center">
                          <BarChart3 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white">{poll.question}</h3>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-white/60 text-sm mb-6">
                      <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{Object.keys(poll.votes || {}).length} votes</span>
                      </div>
                      <span>•</span>
                      <span>Created {new Date(poll.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="space-y-3 mb-4">
                      {poll.options.map((option, index) => {
                        const voteCount = Object.values(poll.votes || {}).filter(vote => vote === index).length;
                        const totalVotes = Object.keys(poll.votes || {}).length;
                        const percentage = totalVotes === 0 ? 0 : (voteCount / totalVotes) * 100;
                        const hasVoted = poll.votes && poll.votes[user.id] !== undefined;
                        const userVote = poll.votes?.[user.id];
                        const isUserChoice = hasVoted && userVote === index;
                        const colors = [
                          'from-blue-400 to-blue-600',
                          'from-green-400 to-green-600',
                          'from-purple-400 to-purple-600',
                          'from-yellow-400 to-yellow-600',
                          'from-red-400 to-red-600',
                          'from-indigo-400 to-indigo-600'
                        ];
                        return (
                          <motion.div
                            key={index}
                            whileHover={!hasVoted ? { scale: 1.02 } : {}}
                            className={`relative overflow-hidden rounded-xl border-2 transition-all ${
                              isUserChoice
                                ? 'border-green-400 bg-green-400/20'
                                : hasVoted
                                ? 'border-white/20 bg-white/5'
                                : 'border-white/20 bg-white/10 hover:border-white/40 cursor-pointer'
                            }`}
                            onClick={() => !hasVoted && handleVoteInPoll(poll.id, index)}
                          >
                            {hasVoted && (
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 1, delay: index * 0.1 }}
                                className={`absolute inset-y-0 left-0 bg-gradient-to-r ${colors[index % colors.length]} opacity-30`}
                              />
                            )}
                            <div className="relative p-4 flex justify-between items-center">
                              <span className="text-white font-medium">{option}</span>
                              {hasVoted && (
                                <div className="flex items-center space-x-2">
                                  <span className="text-white/80 text-sm">{voteCount}</span>
                                  <span className="text-white/60 text-sm">({percentage.toFixed(1)}%)</span>
                                  {isUserChoice && <CheckCircle className="w-4 h-4 text-green-400" />}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                    {!poll.votes || poll.votes[user.id] === undefined ? (
                      <p className="text-white/60 text-sm mb-4 text-center">Click on an option to vote</p>
                    ) : null}
                    <div className="flex gap-2 mt-auto">
                      <Button size="sm" className="bg-red-500 hover:bg-red-600 text-white" variant="destructive" onClick={() => handleDeletePoll(poll.id)}>
                        Delete
                      </Button>
                      <Button size="sm" className="glass-effect border-white/30 text-white hover:bg-white/20" variant="outline" onClick={() => setSelectedPoll(poll)}>
                        View Results
                      </Button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Modals and Dialogs */}
      {showCreateComp && (
        <CreateCompetitionModal
          isOpen={showCreateComp}
          onClose={() => setShowCreateComp(false)}
          onSubmit={handleCreateCompetition}
        />
      )}

      {showCreatePoll && (
        <CreatePollModal
          isOpen={showCreatePoll}
          onClose={() => setShowCreatePoll(false)}
          onSubmit={handleCreatePoll}
        />
      )}

      {selectedCompetition && (
        <CompetitionDetailsModal
          isOpen={!!selectedCompetition}
          onClose={() => setSelectedCompetition(null)}
          competition={selectedCompetition}
          user={user}
          onRegister={() => handleRegisterForCompetition(selectedCompetition.id)}
        />
      )}

      {selectedPoll && (
        <PollResultsModal
          isOpen={!!selectedPoll}
          onClose={() => setSelectedPoll(null)}
          poll={selectedPoll}
          user={user}
        />
      )}

      {showEditComp && editingCompetition && (
        <CreateCompetitionModal
          isOpen={showEditComp}
          onClose={() => { setShowEditComp(false); setEditingCompetition(null); }}
          onSubmit={handleEditCompetition}
          initialData={editingCompetition}
          isEdit={true}
        />
      )}

      {/* Registration Confirmation Dialog */}
      <AlertDialog open={registrationDialog.isOpen} onOpenChange={(open) => !open && setRegistrationDialog({ isOpen: false, competition: null, action: null })}>
        <AlertDialogContent className="glass-effect border-white/20">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              {registrationDialog.action === 'register' ? 'Confirm Registration' : 'Confirm Deletion'}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              {registrationDialog.action === 'register' 
                ? `Are you sure you want to register for "${registrationDialog.competition?.title}"?`
                : `Are you sure you want to delete "${registrationDialog.competition?.title}"? This action cannot be undone.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="glass-effect border-white/30 text-white hover:bg-white/20">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              className={registrationDialog.action === 'register' 
                ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
                : "bg-red-500 hover:bg-red-600 text-white"
              }
              onClick={() => {
                if (registrationDialog.action === 'register') {
                  handleConfirmRegistration();
                } else if (registrationDialog.action === 'delete') {
                  handleDeleteCompetition(registrationDialog.competition.id);
                }
              }}
            >
              {registrationDialog.action === 'register' ? 'Register' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Registration Form Dialog */}
      <AlertDialog open={registrationForm.isOpen} onOpenChange={(open) => !open && setRegistrationForm({ isOpen: false, competition: null, fields: [], values: {} })}>
        <AlertDialogContent className="glass-effect border-white/20 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Registration Form</AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              Please fill out the required information for "{registrationForm.competition?.title}"
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            {registrationForm.fields.map((field, index) => (
              <div key={index}>
                <label className="block text-sm font-medium text-white mb-2">
                  {field.label}
                  {field.required && <span className="text-red-400 ml-1">*</span>}
                </label>
                <input
                  type={field.type || 'text'}
                  value={registrationForm.values[field.label] || ''}
                  onChange={(e) => setRegistrationForm(prev => ({
                    ...prev,
                    values: { ...prev.values, [field.label]: e.target.value }
                  }))}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                  required={field.required}
                />
              </div>
            ))}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="glass-effect border-white/30 text-white hover:bg-white/20">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
              onClick={handleRegistrationFormSubmit}
            >
              Submit Registration
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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

      {/* Achievements Tab Content */}
      {activeTab === 'achievements' && (
        <div className="col-span-full">
          <AchievementsView isCouncil={true} />
        </div>
      )}
    </motion.div>
  );
};

export default StudentCouncilDashboard;