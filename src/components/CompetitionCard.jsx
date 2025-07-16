import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import { toast } from './ui/use-toast';
import { Trophy, Calendar, Users, ExternalLink, CheckCircle, Clock, Star, Zap } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const CompetitionCard = ({ competition, user }) => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [regCount, setRegCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');
  
  const isExpired = new Date(competition.deadline) < new Date();

  const categoryColors = {
    academic: 'from-blue-400 to-blue-600',
    sports: 'from-green-400 to-green-600',
    arts: 'from-purple-400 to-purple-600',
    technology: 'from-orange-400 to-orange-600'
  };

  const categoryIcons = {
    academic: '📚',
    sports: '⚽',
    arts: '🎨',
    technology: '💻'
  };

  useEffect(() => {
    if (!user?.id) {
      console.log("CompetitionCard: No user ID, skipping registration check.");
      return;
    }

    const regs = competition.registrations || [];
    setRegCount(regs.length);
    setIsRegistered(regs.some(r => r.user_id === user.id));

    const fetchCurrentRegistrations = async () => {
      const { data, error } = await supabase
        .from('competitions')
        .select('registrations')
        .eq('id', competition.id)
        .single(); 

      if (error) {
        console.error("CompetitionCard: Error fetching latest registration data:", error.message);
      } else if (data && data.registrations) {
        setRegCount(data.registrations.length);
        setIsRegistered(data.registrations.some(r => r.user_id === user.id));
      }
    };

    fetchCurrentRegistrations();

    // Update countdown timer
    const updateTimer = () => {
      const now = new Date().getTime();
      const deadline = new Date(competition.deadline).getTime();
      const difference = deadline - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        
        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h left`);
        } else if (hours > 0) {
          setTimeLeft(`${hours}h ${minutes}m left`);
        } else {
          setTimeLeft(`${minutes}m left`);
        }
      } else {
        setTimeLeft('Expired');
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 60000); // Update every minute

    return () => clearInterval(timer);
  }, [competition, competition.id, user?.id]);

  const handleRegister = async () => {
    if (!user?.id) {
      toast({ title: "Login Required", description: "Please log in to register for competitions.", variant: "destructive" });
      return;
    }

    if (isRegistered) {
      toast({ title: "Already Registered ✅", description: "You're already in!" });
      return;
    }

    if (isExpired) {
      toast({ title: "Registration Closed", description: "Deadline's over!", variant: "destructive" });
      return;
    }

    setIsLoading(true);

    const registration = {
      user_id: user.id,
      user_name: user.name || user.email || 'Anonymous User',
      user_email: user.email || 'no_email@example.com',
      registered_at: new Date().toISOString(),
    };

    const { error } = await supabase.rpc('add_registration_to_competition', {
      comp_id: competition.id,
      registration: registration, 
    });

    if (error) {
      console.error("CompetitionCard: Supabase RPC registration error details:", error);
      toast({ title: "Registration Failed ❌", description: `Error: ${error.message}`, variant: "destructive" });
    } else {
      toast({ title: "Registered 🎉", description: "You're in!" });
      setIsRegistered(true);
      setRegCount(prev => prev + 1);
    }

    setIsLoading(false);
  };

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

  const iconVariants = {
    idle: { rotate: 0, scale: 1 },
    hover: { 
      rotate: [0, -10, 10, 0], 
      scale: 1.1,
      transition: { duration: 0.5 }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className="glass-effect rounded-2xl p-6 card-hover relative overflow-hidden group"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, currentColor 2px, transparent 2px)`,
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Animated Background Glow */}
      <motion.div
        className={`absolute inset-0 bg-gradient-to-r ${categoryColors[competition.category] || categoryColors.academic} opacity-0 group-hover:opacity-10`}
        animate={{
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3 flex-1">
            <motion.div
              variants={iconVariants}
              className={`w-12 h-12 bg-gradient-to-r ${categoryColors[competition.category] || categoryColors.academic} rounded-xl flex items-center justify-center relative`}
            >
              <Trophy className="w-6 h-6 text-white" />
              <motion.div
                className="absolute inset-0 rounded-xl"
                animate={{
                  boxShadow: [
                    '0 0 0 0 rgba(255, 255, 255, 0)',
                    '0 0 0 4px rgba(255, 255, 255, 0.1)',
                    '0 0 0 0 rgba(255, 255, 255, 0)'
                  ]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity
                }}
              />
            </motion.div>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-bold text-white mb-1 truncate">{competition.title}</h3>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 bg-white/20 text-white/80 px-2 py-1 rounded-full text-xs capitalize">
                  <span>{categoryIcons[competition.category] || '📋'}</span>
                  {competition.category}
                </span>
                {!isExpired && (
                  <motion.span
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="inline-flex items-center gap-1 bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-xs font-medium"
                  >
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                    Active
                  </motion.span>
                )}
              </div>
            </div>
          </div>
          
          <AnimatePresence>
            {isRegistered && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                className="flex items-center space-x-1 text-green-400"
              >
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Registered</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Description */}
        <p className="text-white/80 mb-4 line-clamp-3 leading-relaxed">{competition.description}</p>

        {/* Stats */}
        <div className="flex items-center justify-between text-white/60 text-sm mb-6">
          <div className="flex items-center space-x-4">
            <motion.div 
              className="flex items-center space-x-1"
              whileHover={{ scale: 1.05 }}
            >
              <Calendar className="w-4 h-4" />
              <span>Due: {new Date(competition.deadline).toLocaleDateString()}</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-1"
              whileHover={{ scale: 1.05 }}
            >
              <Users className="w-4 h-4" />
              <span>{regCount} registered</span>
            </motion.div>
          </div>

          {/* Countdown Timer */}
          <motion.div
            className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
              isExpired 
                ? 'bg-red-500/20 text-red-400' 
                : timeLeft.includes('h') || timeLeft.includes('d')
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-yellow-500/20 text-yellow-400'
            }`}
            animate={!isExpired && timeLeft.includes('m') ? {
              scale: [1, 1.05, 1],
            } : {}}
            transition={{
              duration: 1,
              repeat: Infinity
            }}
          >
            <Clock className="w-3 h-3" />
            <span>{timeLeft}</span>
          </motion.div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <motion.div className="flex-1">
            <Button
              onClick={handleRegister}
              disabled={isExpired || isLoading}
              className={`w-full font-semibold py-2 rounded-xl transition-all relative overflow-hidden ${
                isRegistered
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : isExpired
                  ? 'bg-gray-500 cursor-not-allowed text-white'
                  : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white button-glow'
              }`}
              whileHover={!isExpired && !isLoading ? { scale: 1.02 } : {}}
              whileTap={!isExpired && !isLoading ? { scale: 0.98 } : {}}
            >
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                    Registering...
                  </motion.div>
                ) : (
                  <motion.div
                    key="button-text"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center gap-2"
                  >
                    {isRegistered ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Registered ✓
                      </>
                    ) : isExpired ? (
                      <>
                        <Clock className="w-4 h-4" />
                        Expired
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        Register Now
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>
          </motion.div>

          {competition.form_link && (
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                onClick={() => window.open(competition.form_link, '_blank')}
                variant="outline"
                className="glass-effect border-white/30 text-white hover:bg-white/20 p-2"
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
            </motion.div>
          )}
        </div>

        {/* Status Message */}
        <AnimatePresence>
          {isExpired && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="text-red-400 text-sm mt-3 text-center font-medium"
            >
              Registration deadline has passed
            </motion.p>
          )}
        </AnimatePresence>

        {/* Popularity Indicator */}
        {regCount > 10 && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-4 right-4 flex items-center gap-1 bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full text-xs font-medium"
          >
            <Star className="w-3 h-3" />
            Popular
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default CompetitionCard;