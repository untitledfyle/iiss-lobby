import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Trophy, Calendar, Users, ExternalLink, CheckCircle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

const CompetitionCard = ({ competition, user }) => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [regCount, setRegCount] = useState(0);
  const isExpired = new Date(competition.deadline) < new Date();

  const categoryColors = {
    academic: 'from-blue-400 to-blue-600',
    sports: 'from-green-400 to-green-600',
    arts: 'from-purple-400 to-purple-600',
    technology: 'from-orange-400 to-orange-600'
  };

  useEffect(() => {
  if (!user?.id) return;

  const checkRegistrationAndCount = () => {
    const regs = competition.registrations || [];
    setRegCount(regs.length);
    setIsRegistered(regs.some(r => r.user_id === user.id));
  };

  checkRegistrationAndCount();
}, [competition, user?.id]);


    const fetchCount = async () => {
      const { count, error } = await supabase
        .from('registrations')
        .select('*', { count: 'exact', head: true })
        .eq('competition_id', competition.id);

      setRegCount(count || 0);
    };

    fetchRegistration();
    fetchCount();
  }, [competition.id, user?.id]);

  const handleRegister = async () => {
  if (isRegistered) {
    toast({ title: "Already Registered ✅", description: "You're already in!" });
    return;
  }

  if (isExpired) {
    toast({ title: "Registration Closed", description: "Deadline's over!", variant: "destructive" });
    return;
  }

  const registration = {
    user_id: user.id,
    user_name: user.name || '',   // or user.email if no name
    registered_at: new Date().toISOString(),
  };

  const { error } = await supabase.rpc('add_registration_to_competition', {
    comp_id: competition.id,
    registration,
  });

  if (error) {
    toast({ title: "Error", description: error.message, variant: "destructive" });
  } else {
    toast({ title: "Registered 🎉", description: "You’re in!" });
    setIsRegistered(true);
    setRegCount(prev => prev + 1);
  }
};


  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="glass-effect rounded-2xl p-6 card-hover"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 bg-gradient-to-r ${categoryColors[competition.category] || categoryColors.academic} rounded-xl flex items-center justify-center`}>
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">{competition.title}</h3>
            <span className="inline-block bg-white/20 text-white/80 px-2 py-1 rounded-full text-xs capitalize">
              {competition.category}
            </span>
          </div>
        </div>
        {isRegistered && (
          <div className="flex items-center space-x-1 text-green-400">
            <CheckCircle className="w-5 h-5" />
            <span className="text-sm font-medium">Registered</span>
          </div>
        )}
      </div>

      <p className="text-white/80 mb-4 line-clamp-3">{competition.description}</p>

      <div className="flex items-center space-x-4 text-white/60 text-sm mb-6">
        <div className="flex items-center space-x-1">
          <Calendar className="w-4 h-4" />
          <span>Due: {new Date(competition.deadline).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Users className="w-4 h-4" />
          <span>{regCount} registered</span>
        </div>
      </div>

      <div className="flex space-x-3">
        <Button
          onClick={handleRegister}
          disabled={isExpired}
          className={`flex-1 font-semibold py-2 rounded-xl transition-all ${
            isRegistered
              ? 'bg-green-500 hover:bg-green-600 text-white'
              : isExpired
              ? 'bg-gray-500 cursor-not-allowed text-white'
              : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white'
          }`}
        >
          {isRegistered ? 'Registered ✓' : isExpired ? 'Expired' : 'Register Now'}
        </Button>

        {competition.form_link && (
          <Button
            onClick={() => window.open(competition.form_link, '_blank')}
            variant="outline"
            className="glass-effect border-white/30 text-white hover:bg-white/20"
          >
            <ExternalLink className="w-4 h-4" />
          </Button>
        )}
      </div>

      {isExpired && (
        <p className="text-red-400 text-sm mt-2 text-center">
          Registration deadline has passed
        </p>
      )}
    </motion.div>
  );
};

export default CompetitionCard;
