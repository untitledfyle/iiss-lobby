import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, Users, Calendar, ExternalLink } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

const CompetitionDetailsModal = ({ competition, onClose }) => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!competition) return;

    const fetchRegistrations = async () => {
      setLoading(true);

      // 1. Get all registrations for this competition
      const { data: regData, error: regError } = await supabase
        .from('registrations')
        .select('user_id')
        .eq('competition_id', competition.id);

      if (regError) {
        console.error('Error fetching registrations:', regError.message);
        setLoading(false);
        return;
      }

      const userIds = regData.map((r) => r.user_id);

      if (userIds.length === 0) {
        setRegistrations([]);
        setLoading(false);
        return;
      }

      // 2. Fetch student details for each registered user
      const { data: students, error: studentError } = await supabase
        .from('students')
        .select('id, name, email')
        .in('id', userIds);

      if (studentError) {
        console.error('Error fetching student data:', studentError.message);
        setLoading(false);
        return;
      }

      setRegistrations(students);
      setLoading(false);
    };

    fetchRegistrations();
  }, [competition]);

  if (!competition) return null;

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
          {/* HEADER & DETAILS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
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
                          {reg.name?.charAt(0).toUpperCase()}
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
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CompetitionDetailsModal;
