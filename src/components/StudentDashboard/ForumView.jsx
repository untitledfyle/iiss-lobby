import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Send, Heart, MessageCircle, MessageSquare, Trash2 } from 'lucide-react';

const ForumView = ({ forumPosts, onSubmitPost, onLikePost, onDeletePost, isCouncil, currentUser }) => {
  const [newPost, setNewPost] = useState('');

  const handleSubmit = async () => {
    const success = await onSubmitPost(newPost);
    if (success) {
      setNewPost('');
    }
  };

  const canDeletePost = (post) => {
    return isCouncil || post.author_id === currentUser?.id;
  };

  return (
    <div className="space-y-6">
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-4">Share Your Thoughts</h3>
        <div className="space-y-4">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="What's on your mind? Share your worries, thoughts, or suggestions..."
            className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
          />
          <Button
            onClick={handleSubmit}
            disabled={!newPost.trim()}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-6 py-2 rounded-xl"
          >
            <Send className="w-4 h-4 mr-2" />
            Share Post
          </Button>
        </div>
      </div>

      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
        {forumPosts.length === 0 ? (
          <div className="text-center py-12 glass-effect rounded-2xl">
            <MessageSquare className="w-16 h-16 text-white/30 mx-auto mb-4" />
            <p className="text-white/60 text-lg">No posts yet</p>
            <p className="text-white/40">Be the first to share your thoughts!</p>
          </div>
        ) : (
          forumPosts.map((post) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-effect rounded-2xl p-6"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-semibold text-white">{post.author_name}</h4>
                  <p className="text-white/50 text-sm">
                    {new Date(post.created_at).toLocaleDateString()} at{' '}
                    {new Date(post.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <p className="text-white/80 mb-4 whitespace-pre-wrap">{post.content}</p>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => onLikePost(post.id)}
                  className="flex items-center space-x-2 text-white/60 hover:text-red-400 transition-colors"
                >
                  <Heart className="w-4 h-4" />
                  <span>{post.likes || 0}</span>
                </button>
                <button
                  onClick={() => toast({
                    title: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀"
                  })}
                  className="flex items-center space-x-2 text-white/60 hover:text-blue-400 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Reply</span>
                </button>
                {canDeletePost(post) && onDeletePost && (
                  <button
                    onClick={() => onDeletePost(post.id)}
                    className="flex items-center space-x-2 text-white/60 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default ForumView;