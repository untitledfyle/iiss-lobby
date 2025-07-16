import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from '@/components/ui/use-toast';
import { BarChart3, Users, CheckCircle, TrendingUp, Vote, Sparkles } from 'lucide-react';

const PollCard = ({ poll, user, onVote }) => {
  const hasVoted = poll.votes && poll.votes[user.id] !== undefined;
  const totalVotes = Object.keys(poll.votes || {}).length;
  const userVote = poll.votes?.[user.id];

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

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12
      }
    },
    hover: {
      y: -8,
      scale: 1.02,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    }
  };

  const optionVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.1,
        type: "spring",
        stiffness: 100
      }
    }),
    hover: {
      scale: 1.02,
      transition: { type: "spring", stiffness: 400 }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className="glass-effect rounded-2xl p-6 card-hover w-full relative overflow-hidden group"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 30px 30px, currentColor 2px, transparent 2px)`,
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Animated Background */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100"
        animate={{
          background: [
            'linear-gradient(45deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1), rgba(236, 72, 153, 0.1))',
            'linear-gradient(45deg, rgba(147, 51, 234, 0.1), rgba(236, 72, 153, 0.1), rgba(59, 130, 246, 0.1))',
            'linear-gradient(45deg, rgba(236, 72, 153, 0.1), rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1))'
          ]
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3 flex-1">
            <motion.div
              whileHover={{ 
                rotate: [0, -10, 10, 0],
                scale: 1.1
              }}
              transition={{ duration: 0.5 }}
              className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-xl flex items-center justify-center relative"
            >
              <BarChart3 className="w-6 h-6 text-white" />
              <motion.div
                className="absolute inset-0 rounded-xl"
                animate={{
                  boxShadow: [
                    '0 0 0 0 rgba(59, 130, 246, 0)',
                    '0 0 0 4px rgba(59, 130, 246, 0.2)',
                    '0 0 0 0 rgba(59, 130, 246, 0)'
                  ]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity
                }}
              />
            </motion.div>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-bold text-white mb-1">{poll.question}</h3>
              <div className="flex items-center gap-2">
                <motion.span
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="inline-flex items-center gap-1 bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full text-xs font-medium"
                >
                  <Vote className="w-3 h-3" />
                  Poll Active
                </motion.span>
              </div>
            </div>
          </div>
          
          <AnimatePresence>
            {hasVoted && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                className="flex items-center space-x-1 text-green-400"
              >
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Voted</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Stats */}
        <div className="flex items-center space-x-4 text-white/60 text-sm mb-6">
          <motion.div 
            className="flex items-center space-x-1"
            whileHover={{ scale: 1.05 }}
          >
            <Users className="w-4 h-4" />
            <span>{totalVotes} votes</span>
          </motion.div>
          <span>•</span>
          <span>Created {new Date(poll.created_at).toLocaleDateString()}</span>
          
          {totalVotes > 5 && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center space-x-1 text-yellow-400"
            >
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs font-medium">Trending</span>
            </motion.div>
          )}
        </div>

        {/* Options */}
        <div className="space-y-3">
          {poll.options.map((option, index) => {
            const voteCount = getVoteCount(index);
            const percentage = getVotePercentage(index);
            const isUserChoice = hasVoted && userVote === index;
            const isWinning = hasVoted && voteCount > 0 && voteCount === Math.max(...poll.options.map((_, i) => getVoteCount(i)));

            return (
              <motion.div
                key={index}
                custom={index}
                variants={optionVariants}
                initial="hidden"
                animate="visible"
                whileHover={!hasVoted ? "hover" : {}}
                className={`relative overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                  isUserChoice
                    ? 'border-green-400 bg-green-400/20'
                    : hasVoted
                    ? 'border-white/20 bg-white/5'
                    : 'border-white/20 bg-white/10 hover:border-white/40 hover:bg-white/15'
                }`}
                onClick={() => !hasVoted && handleVote(index)}
              >
                {/* Progress Bar Background */}
                {hasVoted && (
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, delay: index * 0.1, ease: "easeOut" }}
                    className={`absolute inset-y-0 left-0 bg-gradient-to-r ${colors[index % colors.length]} opacity-30`}
                  />
                )}
                
                {/* Option Content */}
                <div className="relative p-4 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className={`w-3 h-3 rounded-full border-2 ${
                        isUserChoice 
                          ? 'bg-green-400 border-green-400' 
                          : 'border-white/40'
                      }`}
                      animate={isUserChoice ? {
                        scale: [1, 1.2, 1],
                      } : {}}
                      transition={{ duration: 0.5 }}
                    />
                    <span className="text-white font-medium">{option}</span>
                    
                    {isWinning && hasVoted && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex items-center gap-1 text-yellow-400"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span className="text-xs font-medium">Leading</span>
                      </motion.div>
                    )}
                  </div>
                  
                  {hasVoted && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 + 0.5 }}
                      className="flex items-center space-x-2"
                    >
                      <span className="text-white/80 text-sm font-medium">{voteCount}</span>
                      <span className="text-white/60 text-sm">({percentage.toFixed(1)}%)</span>
                      {isUserChoice && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.3 }}
                        >
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </div>

                {/* Hover Effect */}
                {!hasVoted && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover:opacity-100"
                    whileHover={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Call to Action */}
        <AnimatePresence>
          {!hasVoted && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-white/60 text-sm mt-4 text-center flex items-center justify-center gap-2"
            >
              <Vote className="w-4 h-4" />
              Click on an option to vote
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                👆
              </motion.div>
            </motion.p>
          )}
        </AnimatePresence>

        {/* Results Summary */}
        {hasVoted && totalVotes > 1 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ delay: 1 }}
            className="mt-4 p-3 bg-white/5 rounded-xl border border-white/10"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/70">Total Participation</span>
              <div className="flex items-center gap-2">
                <div className="w-16 bg-white/20 rounded-full h-1 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-green-400 to-blue-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((totalVotes / 50) * 100, 100)}%` }}
                    transition={{ duration: 1, delay: 1.2 }}
                  />
                </div>
                <span className="text-white font-medium">{totalVotes}</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default PollCard;