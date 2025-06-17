import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, Users, Calendar, ExternalLink, Trophy } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient'; // add this import

const CompetitionDetailsModal = ({ competition, onClose }) => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!competition) return;

    const fetchRegistrations = async () => {
      setLoading(true);

      const { data: regs, error: regError } = await supabase
        .from('registrations')
        .select('user_id')
        .eq('competition_id', competition.id);

      if (regError) {
        console.error('Registration fetch error:', regError.message);
        setLoading(false);
        return;
      }

      const userIds = regs.map((r) => r.user_id);

      if (userIds.length === 0) {
        setRegistrations([]);
        setLoading(false);
        return;
      }

      const { data: users, error: userError } = await supabase
        .from('students') // or 'users'
        .select('id, name, email')
        .in('id', userIds);

      if (userError) {
        console.error('User fetch error:', userError.message);
        setLoading(false);
        return;
      }

      setRegistrations(users);
      setLoading(false);
    };

    fetchRegistrations();
  }, [competition]);

  if (!competition) return null;

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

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
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2 }}
          className="bg-gray-800 rounded-3xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col glass-effect border border-white/20"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-white/20 flex items-center justify-between">
            <h2 className="text-3xl font-bold text-white gradient-text">
              {competition.name}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white/70 hover:text-white"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>

          {/* Content */}
          <div className="p-6 flex-grow overflow-y-auto custom-scrollbar">
            <p className="text-white/80 mb-6 leading-relaxed">
              {competition.description}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Competition Info */}
              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Competition Details</h3>
                <div className="space-y-3">
                  <div className="flex items-center text-white/70">
                    <Trophy className="w-5 h-5 mr-2 text-blue-400" />
                    <span className="font-semibold">Type:</span> {competition.type}
                  </div>
                  <div className="flex items-center text-white/70">
                    <Calendar className="w-5 h-5 mr-2 text-purple-400" />
                    <span className="font-semibold">Deadline:</span>{' '}
                    {new Date(competition.deadline).toLocaleDateString()}
                  </div>
                  {competition.link && (
                    <a
                      href={competition.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-blue-400 hover:underline"
                    >
                      <ExternalLink className="w-5 h-5 mr-2" />
                      View Details/Register
                    </a>
                  )}
                </div>
              </div>

              {/* Registered Students */}
              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                  <Users className="w-5 h-5 mr-2 text-green-400" /> Registered Students ({registrations.length})
                </h3>
                {loading ? (
                  <p className="text-white/60">Loading registered students...</p>
                ) : registrations.length === 0 ? (
                  <p className="text-white/60">No students registered yet.</p>
                ) : (
                  <ul className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                    {registrations.map((student) => (
                      <li key={student.id} className="flex items-center justify-between text-white/80">
                        <span>{student.name}</span>
                        <span className="text-sm text-white/60">{student.email}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Stats */}
              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Competition Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-white/70">Total Registrations</span>
                    <span className="text-white font-semibold">{registrations.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Created</span>
                    <span className="text-white font-semibold">
                      {new Date(competition.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Status</span>
                    <span className={`font-semibold ${
                      new Date(competition.deadline) > new Date()
                        ? 'text-green-400'
                        : 'text-red-400'
                    }`}>
                      {new Date(competition.deadline) > new Date() ? 'Active' : 'Expired'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CompetitionDetailsModal;