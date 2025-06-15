import React from 'react';
import { motion } from 'framer-motion';
import CompetitionCard from '@/components/CompetitionCard';
import { Trophy } from 'lucide-react';

const CompetitionsView = ({ competitions, user, onRegister }) => {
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
      {competitions.map((comp) => (
        <CompetitionCard
          key={comp.id}
          competition={comp}
          user={user}
          onRegister={onRegister}
        />
      ))}
    </div>
  );
};

export default CompetitionsView;