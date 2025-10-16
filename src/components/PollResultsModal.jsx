import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, BarChart3, Users } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

const PollResultsModal = ({ poll, onClose }) => {
  if (!poll) return null;

  const totalVotes = Object.keys(poll.votes || {}).length;
  const voteCounts = poll.options.map((option, index) => {
    const count = Object.values(poll.votes || {}).filter(vote => vote === index).length;
    return { option, count, percentage: totalVotes > 0 ? (count / totalVotes) * 100 : 0 };
  });

  const [votersByOption, setVotersByOption] = useState({});
  const [loadingVoters, setLoadingVoters] = useState(false);

  useEffect(() => {
    const loadVoters = async () => {
      const votes = poll.votes || {};
      const userIds = Object.keys(votes);
      if (userIds.length === 0) { setVotersByOption({}); return; }
      setLoadingVoters(true);
      try {
        // Fetch display names
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, display_name')
          .in('id', userIds);
        const { data: users } = await supabase
          .from('users')
          .select('id, email')
          .in('id', userIds);
        const emailById = Object.fromEntries((users || []).map(u => [u.id, u.email]));
        const nameById = Object.fromEntries((profiles || []).map(p => [p.id, p.display_name]));
        const byOption = {};
        for (const [uid, optIdx] of Object.entries(votes)) {
          const name = nameById[uid] || emailById[uid] || uid;
          if (!byOption[optIdx]) byOption[optIdx] = [];
          byOption[optIdx].push({ id: uid, name });
        }
        // Sort names alphabetically per option for readability
        Object.keys(byOption).forEach(k => byOption[k].sort((a,b)=>a.name.localeCompare(b.name)));
        setVotersByOption(byOption);
      } finally {
        setLoadingVoters(false);
      }
    };
    loadVoters();
  }, [poll]);

  const colors = [
    'from-blue-400 to-blue-600',
    'from-green-400 to-green-600',
    'from-purple-400 to-purple-600',
    'from-yellow-400 to-yellow-600',
    'from-red-400 to-red-600',
    'from-indigo-400 to-indigo-600'
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="glass-effect rounded-3xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Poll Results</h2>
                <p className="text-white/70">{poll.question}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/60 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-6">
            <div className="flex items-center space-x-4 text-white/70 mb-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>{totalVotes} total votes</span>
              </div>
              <span>•</span>
              <span>Created {new Date(poll.created_at || poll.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="space-y-4">
            {voteCounts.map((result, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-effect rounded-2xl p-6"
              >
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-white font-semibold">{result.option}</h3>
                  <div className="text-right">
                    <span className="text-white font-bold text-lg">{result.count}</span>
                    <span className="text-white/60 text-sm ml-1">
                      ({result.percentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                
                <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.percentage}%` }}
                    transition={{ duration: 1, delay: index * 0.2 }}
                    className={`h-full bg-gradient-to-r ${colors[index % colors.length]} rounded-full`}
                  />
                </div>

                {/* Voters list */}
                <div className="mt-3">
                  {loadingVoters ? (
                    <p className="text-white/60 text-sm">Loading voters…</p>
                  ) : (
                    <>
                      {Array.isArray(votersByOption[index]) && votersByOption[index].length > 0 ? (
                        <div className="mt-2">
                          <p className="text-white/70 text-sm mb-1">Voters:</p>
                          <div className="flex flex-wrap gap-2">
                            {votersByOption[index].map(v => (
                              <span key={v.id} className="px-2 py-1 rounded-full bg-white/10 text-white/80 text-xs">
                                {v.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-white/50 text-xs mt-2">No voters for this option yet.</p>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {totalVotes === 0 && (
            <div className="text-center py-8">
              <BarChart3 className="w-16 h-16 text-white/30 mx-auto mb-4" />
              <p className="text-white/60 text-lg">No votes yet</p>
              <p className="text-white/40">Waiting for students to participate</p>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PollResultsModal;
