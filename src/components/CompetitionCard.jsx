import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Trophy, Calendar, Users, ExternalLink, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const CompetitionCard = ({ competition, user }) => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const isExpired = new Date(competition.deadline) < new Date();

  // Fetch registrations from Supabase on load
  useEffect(() => {
    const fetchRegistrations = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('registrations')
        .select('user_id')
        .eq('competition_id', competition.id);

      if (error) {
        toast({
          title: 'Error fetching registrations',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        setRegistrations(data);
      }
      setLoading(false);
    };

    fetchRegistrations();
  }, [competition.id]);

  const isRegistered = registrations.some(reg => reg.user_id === user.id);

  const categoryColors = {
    academic: 'from-blue-400 to-blue-600',
    sports: 'from-green-400 to-green-600',
    arts: 'from-purple-400 to-purple-600',
    technology: 'from-orange-400 to-orange-600',
  };

  const handleRegister = async () => {
    if (isRegistered) {
      toast({
        title: 'Already Registered! ✅',
        description: "You're already registered for this competition",
      });
      return;
    }

    if (isExpired) {
      toast({
        title: 'Registration Closed',
        description: 'The registration deadline has passed',
        variant: 'destructive',
      });
      return;
    }

    const { error } = await supabase.from('registrations').insert([
      { competition_id: competition.id, user_id: user.id },
    ]);

    if (error) {
      toast({
        title: 'Registration Failed',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Registered Successfully! 🎉',
    });

    // Update registrations state locally after success
    setRegistrations(prev => [...prev, { user_id: user.id }]);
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
          <div
            className={`w-12 h-12 bg-gradient-to-r ${
              categoryColors[competition.category] || categoryColors.academic
            } rounded-xl flex items-center justify-center`}
          >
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
          <span>{registrations.length} registered</span>
        </div>
      </div>

      <div className="flex space-x-3">
        <Button
          onClick={handleRegister}
          disabled={isExpired || loading}
          className={`flex-1 font-semibold py-2 rounded-xl transition-all ${
            isRegistered
              ? 'bg-green-500 hover:bg-green-600 text-white'
              : isExpired
              ? 'bg-gray-500 cursor-not-allowed text-white'
              : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white'
          }`}
        >
          {isRegistered ? 'Registered ✓' : isExpired ? 'Expired' : loading ? 'Loading...' : 'Register Now'}
        </Button>

        {competition.formLink && (
          <Button
            onClick={() => window.open(competition.formLink, '_blank')}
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
