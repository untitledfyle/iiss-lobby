import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from './ui/button';
import { toast } from './ui/use-toast';
import { Trophy, Calendar, Users, ExternalLink, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const CompetitionCard = ({ competition, user }) => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [regCount, setRegCount] = useState(0);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const isExpired = new Date(competition.deadline) < new Date();

  const categoryColors = {
    academic: 'from-blue-400 to-blue-600',
    sports: 'from-green-400 to-green-600',
    arts: 'from-purple-400 to-purple-600',
    technology: 'from-orange-400 to-orange-600'
  };

  const renderDescription = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const inline = (str) => {
      const parts = [];
      const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
      let lastIndex = 0;
      let m;
      while ((m = linkPattern.exec(str)) !== null) {
        if (m.index > lastIndex) parts.push(str.slice(lastIndex, m.index));
        parts.push(<a key={`m${m.index}`} href={m[2]} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{m[1]}</a>);
        lastIndex = m.index + m[0].length;
      }
      const remaining = str.slice(lastIndex);
      const codeSplit = remaining.split(/(`[^`]+`)/g);
      codeSplit.forEach((seg, i) => {
        if (/^`[^`]+`$/.test(seg)) {
          parts.push(<code key={`c${i}`} className="bg-white/10 border border-white/20 px-1 py-0.5 rounded text-white/90">{seg.slice(1, -1)}</code>);
        } else {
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
                  iseg.split(urlRegex).forEach((p, idx) => {
                    if (/^https?:\/\//.test(p)) {
                      parts.push(<a key={`u${i}-${j}-${k}-${idx}`} href={p} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{p}</a>);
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
            {items.map((it, idx) => (<li key={idx}>{inline(it)}</li>))}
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
            {items.map((it, idx) => (<li key={idx}>{inline(it)}</li>))}
          </ol>
        );
        continue;
      }
      blocks.push(<p key={`p${i}`} className="mb-2 break-words">{inline(line)}</p>);
      i++;
    }
    return blocks;
  };

useEffect(() => {
  if (!user?.id) {
    console.log("CompetitionCard: No user ID, skipping registration check.");
    return;
  }

  // Check local registrations array if available
  const regs = competition.registrations || [];
  setRegCount(regs.length);
  setIsRegistered(regs.some(r => r.user_id === user.id));
  console.log(`CompetitionCard: Initial state for competition ${competition.id}: isRegistered=${isRegistered}, regCount=${regs.length}`);


  // Fetch registration data from supabase to ensure it's up-to-date
  const fetchCurrentRegistrations = async () => {
    console.log(`CompetitionCard: Fetching latest registrations for competition ID: ${competition.id}`);
    const { data, error } = await supabase
      .from('competitions')
      .select('registrations') // Only select the registrations column
      .eq('id', competition.id)
      .single(); 

    if (error) {
      console.error("CompetitionCard: Error fetching latest registration data:", error.message);
    } else if (data && data.registrations) {
      setRegCount(data.registrations.length);
      setIsRegistered(data.registrations.some(r => r.user_id === user.id));
      console.log(`CompetitionCard: Updated state after fetch for competition ${competition.id}: isRegistered=${data.registrations.some(r => r.user_id === user.id)}, regCount=${data.registrations.length}`);
    }
  };

  fetchCurrentRegistrations();
}, [competition, competition.id, user?.id]); // Re-run effect if competition or user changes

  const handleRegister = async () => {
    if (!user?.id) {
      toast({ title: "Login Required", description: "Please log in to register for competitions.", variant: "destructive" });
      return;
    }

    if (isRegistered) {
      toast({ title: "Already Registered ✅", description: "You're already in!" });
      console.log(`Competition ${competition.id}: Already registered, stopping.`);
      return;
    }

    if (isExpired) {
      toast({ title: "Registration Closed", description: "Deadline's over!", variant: "destructive" });
      console.log(`Competition ${competition.id}: Expired, stopping.`);
      return;
    }

    // Load user defaults from profiles (display_name, grade, section)
    let profile = null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name, grade, section')
        .eq('id', user.id)
        .single();
      if (!error) profile = data;
    } catch (e) {
      console.warn('CompetitionCard: could not load profile defaults', e);
    }

    const displayName = profile?.display_name || user.name || user.email || 'Anonymous User';
    const grade = profile?.grade || '';
    const section = profile?.section || '';
    const gradeSection = `${grade}${grade && section ? ' - ' : ''}${section}`.trim();
    // Extract Admin No from email pattern s<digits>@iiss.ae
    let adminNo = '';
    if (typeof user.email === 'string') {
      const m = user.email.match(/^s(\d+)@iiss\.ae$/i);
      if (m) adminNo = m[1];
    }

    // Prefill details object based on competition.registration_fields labels
    const details = {};
    const regFields = Array.isArray(competition.registration_fields) ? competition.registration_fields : [];
    regFields.forEach((field) => {
      const label = (field?.label || '').toString().trim().toLowerCase();
      if (!label) return;
      if (['name', 'full name'].includes(label)) details[field.label] = displayName;
      else if (label === 'grade') details[field.label] = grade;
      else if (label === 'section') details[field.label] = section;
      else if (label === 'grade section' || label === 'grade-section') details[field.label] = gradeSection;
      else if (label === 'admin no' || label === 'admin number' || (label.includes('admin') && (label.includes('no') || label.includes('number')))) details[field.label] = adminNo;
      // leave other fields empty for manual fill if needed in future
    });

    // Build registration payload
    const registration = {
      user_id: user.id,
      user_name: displayName,
      user_email: user.email || 'no_email@example.com',
      registered_at: new Date().toISOString(),
      details: Object.keys(details).length ? details : undefined,
    };

    console.log("CompetitionCard: Attempting to register with payload:", registration);
    console.log("CompetitionCard: Calling Supabase RPC 'add_registration_to_competition' for comp_id:", competition.id);

    const { error } = await supabase.rpc('add_registration_to_competition', {
      comp_id: competition.id,
      registration: registration, 
    });

    if (error) {
      console.error("CompetitionCard: Supabase RPC registration error details:", error);
      toast({ title: "Registration Failed ❌", description: `Error: ${error.message}`, variant: "destructive" });
    } else {
      toast({ title: "Registered 🎉", description: "You’re in!" });
      setIsRegistered(true); // Optimistically update UI
      setRegCount(prev => prev + 1); // Optimistically update count
      console.log(`CompetitionCard: Registration successful for competition ID: ${competition.id}. Optimistically updated UI.`);
      // Consider re-fetching competitions in parent component (StudentDashboard) 
      // or using Supabase real-time subscriptions for immediate consistency across users/sessions.
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="glass-effect rounded-2xl p-6 card-hover"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 bg-gradient-to-r ${categoryColors[competition.category] || categoryColors.academic} rounded-xl flex items-center justify-center`}>
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">{competition.title}</h3>
            <span className="inline-block bg-white/20 text-white/80 px-2 py-1 rounded-full text-xs capitalize">
              {competition.category}
            </span>
          </div>
        </div>
        {isRegistered && (
          <div className="flex items-center space-x-1 text-green-400">
            <CheckCircle className="w-5 h-5" />
            <span className="text-sm font-medium">Registered</span>
          </div>
        )}
      </div>

      <div className={`text-white/80 mb-2 ${showFullDesc ? '' : 'line-clamp-3 [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical] overflow-hidden'}`}>
        {renderDescription(competition.description)}
      </div>
      <button
        type="button"
        onClick={() => setShowFullDesc(v => !v)}
        className="text-xs text-blue-300 hover:text-blue-200 underline mb-4"
        aria-expanded={showFullDesc}
      >
        {showFullDesc ? 'Show less' : 'Show more'}
      </button>

      <div className="flex items-center space-x-4 text-white/60 text-sm mb-6">
        <div className="flex items-center space-x-1">
          <Calendar className="w-4 h-4" />
          <span>Due: {new Date(competition.deadline).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Users className="w-4 h-4" />
          <span>{regCount} registered</span>
        </div>
      </div>

      <div className="flex space-x-3">
        <Button
          onClick={handleRegister}
          disabled={isExpired}
          className={`flex-1 font-semibold py-2 rounded-xl transition-all ${
            isRegistered
              ? 'bg-green-500 hover:bg-green-600 text-white'
              : isExpired
              ? 'bg-gray-500 cursor-not-allowed text-white'
              : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white'
          }`}
        >
          {isRegistered ? 'Registered ✓' : isExpired ? 'Expired' : 'Register Now'}
        </Button>

        {competition.form_link && (
          <Button
            onClick={() => window.open(competition.form_link, '_blank')}
            variant="outline"
            className="glass-effect border-white/30 text-white hover:bg-white/20"
          >
            <ExternalLink className="w-4 h-4" />
          </Button>
        )}
      </div>

      {isExpired && (
        <p className="text-red-400 text-sm mt-2 text-center">
          Registration deadline has passed
        </p>
      )}
    </motion.div>
  );
};

export default CompetitionCard;
