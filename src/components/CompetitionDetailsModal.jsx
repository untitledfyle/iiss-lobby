import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, Users, Calendar, ExternalLink, Trophy } from 'lucide-react';
// Supabase import is generally not needed in this specific modal
// if all user details (name, email) are embedded in the 'registrations' array
// However, I'll keep it for consistency if it's used elsewhere for fetching.
// import { supabase } from '@/lib/supabaseClient';

const CompetitionDetailsModal = ({ competition, onClose }) => {
  // The 'registrations' data is now expected to be directly within the 'competition' object
  // as handled by the StudentDashboard's registration logic.
  // No need to fetch from a separate 'registration' or 'students' table here.
  const registrations = competition?.registrations || [];
  const loading = false; // No async fetching within this modal for registrations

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
              <Trophy className="inline-block w-8 h-8 mr-2 text-blue-300" />
              {competition.title}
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
                    <span className="font-semibold">Type:</span> {competition.category}
                  </div>
                  <div className="flex items-center text-white/70">
                    <Calendar className="w-5 h-5 mr-2 text-purple-400" />
                    <span className="font-semibold">Deadline:</span>{' '}
                    {new Date(competition.deadline).toLocaleDateString()}
                  </div>
                  {competition.form_link && (
                    <a
                      href={competition.form_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-blue-400 hover:underline"
                    >
                      <ExternalLink className="w-5 h-5 mr-2" />
                      View Registration Form
                    </a>
                  )}
                </div>
              </div>

              {/* Registered Students - DIRECTLY from competition.registrations */}
              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                  <Users className="w-5 h-5 mr-2 text-green-400" /> Registered Students ({registrations.length})
                </h3>
                {loading ? ( // 'loading' is always false now, but keep structure for clarity
                  <p className="text-white/60">Loading registered students...</p>
                ) : registrations.length === 0 ? (
                  <p className="text-white/60">No students registered yet.</p>
                ) : (
                  <ul className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                    {registrations.map((reg, index) => (
                      <li key={reg.user_id || index} className="flex items-center justify-between text-white/80">
                        {/* Display user_name and user_email directly from the embedded object */}
                        <span>{reg.user_name}</span>
                        <span className="text-sm text-white/60">{reg.user_email}</span>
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
                      {new Date(competition.created_at).toLocaleDateString()}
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
