import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Send, Heart, MessageCircle, MessageSquare, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

const ForumView = ({ forumPosts, onSubmitPost, onLikePost, onDeletePost, isCouncil, currentUser }) => {
  const [newPost, setNewPost] = useState('');
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSharing, setIsSharing] = useState(false);
  const [shareCooldown, setShareCooldown] = useState(false);
  const [likedLocal, setLikedLocal] = useState({});

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setImagePreviews(files.map(file => URL.createObjectURL(file)));
  };

  const handleSubmit = async () => {
    if (isSharing || shareCooldown) return;
    setIsSharing(true);
    // Ensure user is authenticated before attempting storage uploads
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session) {
      toast({ title: 'Not signed in', description: 'Please sign in again and retry sharing.', variant: 'destructive' });
      setIsSharing(false);
      return;
    }
    let uploadedImages = [];
    if (images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${i}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
        const { data, error } = await supabase.storage.from('forum').upload(fileName, file);
        if (!error) {
          const { data: publicUrlData } = supabase.storage.from('forum').getPublicUrl(fileName);
          uploadedImages.push({ url: publicUrlData.publicUrl, alt: file.name });
        }
      }
    }
    const success = await onSubmitPost(newPost, uploadedImages);
    if (success) {
      setNewPost('');
      setImages([]);
      setImagePreviews([]);
      setShareCooldown(true);
      setTimeout(() => setShareCooldown(false), 5000);
    }
  };

  const canDeletePost = (post) => {
    return isCouncil || post.author_id === currentUser?.id;
  };

  const handleLikePost = (postId) => {
    if (likedLocal[postId]) return;
    setLikedLocal((prev) => ({ ...prev, [postId]: true }));
    onLikePost(postId);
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
          <input type="file" accept="image/*" multiple onChange={handleImageChange} className="block w-full text-white mt-2" />
          {imagePreviews.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {imagePreviews.map((src, idx) => (
                <img key={idx} src={src} alt="Preview" className="w-20 h-20 object-cover rounded-lg" />
              ))}
            </div>
          )}
          <Button
            onClick={handleSubmit}
            disabled={!newPost.trim() || isSharing || shareCooldown}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-6 py-2 rounded-xl"
          >
            <Send className="w-4 h-4 mr-2" />
            {shareCooldown ? 'Please wait…' : isSharing ? 'Sharing…' : 'Share Post'}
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
              {post.images && post.images.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {post.images.map((img, idx) => (
                    <img key={idx} src={img.url} alt={img.alt || 'Forum image'} className="w-24 h-24 object-cover rounded-lg" />
                  ))}
                </div>
              )}
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => handleLikePost(post.id)}
                  disabled={!!likedLocal[post.id]}
                  className={`flex items-center space-x-2 transition-colors ${likedLocal[post.id] ? 'text-red-400 cursor-not-allowed' : 'text-white/60 hover:text-red-400'}`}
                >
                  <Heart className="w-4 h-4" />
                  <span>{post.likes || 0}</span>
                </button>
                <button
                  onClick={() => toast({ title: "Replies not implemented yet" })}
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