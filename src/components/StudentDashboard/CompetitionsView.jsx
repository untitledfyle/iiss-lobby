import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, CheckCircle, Calendar, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CompetitionsView = ({ competitions, user, onRegister, onDelete }) => {
  const canManage = user?.role === 'student-council' || user?.role === 'admin';
  const categoryColors = {
    academic: 'from-blue-400 to-blue-600',
    sports: 'from-green-400 to-green-600',
    arts: 'from-purple-400 to-purple-600',
    technology: 'from-orange-400 to-orange-600'
  };

  if (competitions.length === 0) {
    return (
      <div className="col-span-full text-center py-12">
        <Trophy className="w-16 h-16 text-white/30 mx-auto mb-4" />
        <p className="text-white/60 text-lg">No competitions available</p>
        <p className="text-white/40">Check back later for new competitions!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {competitions.map((comp) => {
        const isRegistered = comp.registrations?.some(reg => reg.user_id === user.id);
        const isExpired = new Date(comp.deadline) < new Date();
        const regCount = comp.registrations?.length || 0;

        return (
          <motion.div
            key={comp.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            className="glass-effect rounded-2xl p-6 card-hover bg-white/20 backdrop-blur-xl text-white shadow border border-white/20"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 bg-gradient-to-r ${categoryColors[comp.category] || categoryColors.academic} rounded-xl flex items-center justify-center`}>
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white drop-shadow">{comp.title}</h3>
                  <span className="inline-block bg-white/10 text-white/80 px-2 py-1 rounded-full text-xs capitalize drop-shadow">
                    {comp.category}
                  </span>
                </div>
              </div>
              {isRegistered && (
                <div className="flex items-center space-x-1 text-green-400 drop-shadow">
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Registered</span>
                </div>
              )}
            </div>
            <p className="text-white/80 mb-4 line-clamp-3 drop-shadow">{comp.description}</p>
            <div className="flex items-center space-x-4 text-white/60 text-sm mb-6 drop-shadow">
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>Due: {new Date(comp.deadline).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{regCount} registered</span>
              </div>
            </div>
            {Array.isArray(comp.attachments) && comp.attachments.length > 0 && (
              <div className="mb-4">
                <p className="text-white/70 text-sm mb-2 drop-shadow">Attachments</p>
                <ul className="space-y-2">
                  {comp.attachments.map((att, idx) => (
                    <li key={idx} className="flex items-center justify-between bg-white/10 border border-white/20 rounded-lg px-3 py-2">
                      <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:underline truncate mr-3">
                        {att.name || `Attachment ${idx + 1}`}
                      </a>
                      {att.size ? (
                        <span className="text-white/60 text-xs">{Math.ceil(att.size/1024)} KB</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex space-x-3">
              <Button
                onClick={() => onRegister(comp)}
                disabled={isExpired}
                className={`flex-1 font-semibold py-2 rounded-xl transition-all ${
                  isRegistered
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : isExpired
                    ? 'bg-gray-400 cursor-not-allowed text-white'
                    : 'bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white'
                }`}
              >
                {isRegistered ? 'Registered ✓' : isExpired ? 'Expired' : 'Register Now'}
              </Button>
              {canManage && typeof onDelete === 'function' && (
                <Button
                  onClick={() => onDelete(comp)}
                  variant="destructive"
                  className="bg-red-500 hover:bg-red-600 text-white"
                >
                  Delete
                </Button>
              )}
            </div>
            {isExpired && (
              <p className="text-red-400 text-sm mt-2 text-center drop-shadow">
                Registration deadline has passed
              </p>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};

export default CompetitionsView;