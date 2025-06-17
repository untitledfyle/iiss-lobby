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
        .from('registration')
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

  const categoryColors = {
    academic: 'from-blue-400 to-blue-600',
    sports: 'from-green-400 to-green-600',
    arts: 'from-purple-400 to-purple-600',
    technology: 'from-orange-400 to-orange-600'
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
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="glass-effect rounded-3xl p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* ...same header code... */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* ...same description + details section... */}
              <div className="flex items-center space-x-6 text-white/70">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Deadline: {new Date(competition.deadline).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>{registrations.length} registered</span>
                </div>
              </div>

              {competition.formLink && (
                <div>
                  <Button
                    onClick={() => window.open(competition.formLink, '_blank')}
                    className="bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-3 rounded-xl"
                  >
                    <ExternalLink className="w-5 h-5 mr-2" />
                    Open Registration Form
                  </Button>
                </div>
              )}
            </div>

            {/* Registered Students */}
            <div className="space-y-6">
              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Registered Students
                </h3>
                {loading ? (
                  <p className="text-white/60 text-center py-4">Loading...</p>
                ) : registrations.length === 0 ? (
                  <p className="text-white/60 text-center py-4">No registrations yet</p>
                ) : (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {registrations.map((reg, index) => (
                      <motion.div
                        key={reg.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center space-x-3 p-3 bg-white/10 rounded-xl"
                      >
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          {reg.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{reg.name}</p>
                          <p className="text-white/60 text-xs truncate">{reg.email}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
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
