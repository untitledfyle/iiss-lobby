import React from 'react';
import { motion } from 'framer-motion';
import { toast } from '@/components/ui/use-toast';
import { BarChart3, Users, CheckCircle } from 'lucide-react';

const PollCard = ({ poll, user, onVote }) => {
  const hasVoted = poll.votes && poll.votes[user.id] !== undefined;
  const totalVotes = Object.keys(poll.votes || {}).length;
  const userVote = poll.votes?.[user.id];

  
  console.log("Poll ID:", poll.id);
  console.log("User ID:", user.id);
  console.log("Poll votes object:", poll.votes);
  console.log("Has Voted:", hasVoted); // Add this line
  
  const handleVote = (optionIndex) => {
    if (hasVoted) {
      toast({
        title: "Already Voted! ✅",
        description: "You've already participated in this poll",
      });
      return;
    }
    
    onVote(poll.id, optionIndex);
  };

  const getVoteCount = (optionIndex) => {
    if (!poll.votes) return 0;
    return Object.values(poll.votes).filter(vote => vote === optionIndex).length;
  };

  const getVotePercentage = (optionIndex) => {
    if (totalVotes === 0) return 0;
    return (getVoteCount(optionIndex) / totalVotes) * 100;
  };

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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="glass-effect rounded-2xl p-6 card-hover w-full"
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
        {hasVoted && (
          <div className="flex items-center space-x-1 text-green-400">
            <CheckCircle className="w-5 h-5" />
            <span className="text-sm font-medium">Voted</span>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-4 text-white/60 text-sm mb-6">
        <div className="flex items-center space-x-1">
          <Users className="w-4 h-4" />
          <span>{totalVotes} votes</span>
        </div>
        <span>•</span>
        <span>Created {new Date(poll.created_at).toLocaleDateString()}</span>
      </div>

      <div className="space-y-3">
        {poll.options.map((option, index) => {
          const voteCount = getVoteCount(index);
          const percentage = getVotePercentage(index);
          const isUserChoice = hasVoted && userVote === index;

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
              onClick={() => !hasVoted && handleVote(index)}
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

      {!hasVoted && (
        <p className="text-white/60 text-sm mt-4 text-center">
          Click on an option to vote
        </p>
      )}
    </motion.div>
  );
};

export default PollCard;
