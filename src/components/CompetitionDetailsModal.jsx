
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, Users, Calendar, ExternalLink, Trophy } from 'lucide-react';

const CompetitionDetailsModal = ({ competition, onClose }) => {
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
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 bg-gradient-to-r ${categoryColors[competition.category] || categoryColors.academic} rounded-xl flex items-center justify-center`}>
                <Trophy className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">{competition.title}</h2>
                <span className="inline-block bg-white/20 text-white/80 px-3 py-1 rounded-full text-sm mt-2 capitalize">
                  {competition.category}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/60 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-white mb-3">Description</h3>
                <p className="text-white/80 leading-relaxed">{competition.description}</p>
              </div>

              <div className="flex items-center space-x-6 text-white/70">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Deadline: {new Date(competition.deadline).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>{competition.registrations?.length || 0} registered</span>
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

            <div className="space-y-6">
              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Registered Students
                </h3>
                
                {!competition.registrations || competition.registrations.length === 0 ? (
                  <p className="text-white/60 text-center py-4">No registrations yet</p>
                ) : (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {competition.registrations.map((reg, index) => (
                      <motion.div
                        key={reg.userId}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center space-x-3 p-3 bg-white/10 rounded-xl"
                      >
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          {reg.userName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{reg.userName}</p>
                          <p className="text-white/60 text-xs truncate">{reg.userEmail}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Competition Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-white/70">Total Registrations</span>
                    <span className="text-white font-semibold">{competition.registrations?.length || 0}</span>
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
