import React from 'react';
import PollCard from '@/components/PollCard';
import { BarChart3 } from 'lucide-react';

const PollsView = ({ polls, user, onVote }) => {
  if (polls.length === 0) {
    return (
      <div className="col-span-full text-center py-12">
        <BarChart3 className="w-16 h-16 text-white/30 mx-auto mb-4" />
        <p className="text-white/60 text-lg">No polls available</p>
        <p className="text-white/40">Check back later for new polls!</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {polls.map((poll) => (
        <PollCard
          key={poll.id}
          poll={poll}
          user={user}
          onVote={onVote}
        />
      ))}
    </div>
  );
};

export default PollsView;