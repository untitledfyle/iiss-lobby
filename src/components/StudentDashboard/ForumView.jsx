import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Send, Heart, MessageCircle, MessageSquare, Trash2, X, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

const ForumView = ({ forumPosts, onSubmitPost, onLikePost, onDeletePost, isCouncil, currentUser }) => {
  const [newPost, setNewPost] = useState('');
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSharing, setIsSharing] = useState(false);
  const [shareCooldown, setShareCooldown] = useState(false);
  const [likedLocal, setLikedLocal] = useState({});
  const [selectedPost, setSelectedPost] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState('recent');
  const [modalImageIndex, setModalImageIndex] = useState(0);
  const composerRef = useRef(null);
  const [showComposeModal, setShowComposeModal] = useState(false);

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
      setShowComposeModal(false);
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
  
  const tabs = [
    { key: 'recent', label: 'Recent' },
    { key: 'trending', label: 'Trending' },
    { key: 'discussions', label: 'Discussions' },
    { key: 'media', label: 'Media' }
  ];

  const filteredPosts = useMemo(() => {
    let arr = Array.isArray(forumPosts) ? [...forumPosts] : [];
    switch (selectedTab) {
      case 'trending':
        return arr.sort((a, b) => (b.likes || 0) - (a.likes || 0));
      case 'discussions':
        return arr
          .filter(p => (p.content?.length || 0) > 140)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      case 'media':
        return arr
          .filter(p => Array.isArray(p.images) && p.images.length > 0)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      case 'recent':
      default:
        return arr.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
  }, [forumPosts, selectedTab]);
  const openComposer = () => {
    setShowComposeModal(true);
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
            ref={composerRef}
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

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setSelectedTab(t.key)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${selectedTab === t.key ? 'bg-white/20 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="text-center py-12 glass-effect rounded-2xl">
            <MessageSquare className="w-16 h-16 text-white/30 mx-auto mb-4" />
            <p className="text-white/60 text-lg">No posts yet</p>
            <p className="text-white/40">Be the first to share your thoughts!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPosts.map((post) => {
              const hasImages = Array.isArray(post.images) && post.images.length > 0;
              const firstImg = hasImages ? post.images[0].url : null;
              const snippet = (post.content || '').slice(0, 140);
              return (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="glass-effect rounded-2xl overflow-hidden cursor-pointer border border-white/10"
                  onClick={() => { setSelectedPost(post); setModalImageIndex(0); setShowPostModal(true); }}
                >
                  {hasImages && (
                    <div className="relative h-40">
                      <img src={firstImg} alt="Post" className="w-full h-full object-cover" loading="lazy" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-2 left-3 right-3 text-white text-xs truncate">
                        {snippet}
                      </div>
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-white leading-tight">{post.author_name}</h4>
                        <p className="text-white/50 text-xs">
                          {new Date(post.created_at).toLocaleDateString()} · {new Date(post.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    {!hasImages && (
                      <p className="text-white/80 text-sm mb-3 line-clamp-3">{snippet}</p>
                    )}
                    <div className="flex items-center gap-4 text-white/70 text-sm">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleLikePost(post.id); }}
                        disabled={!!likedLocal[post.id]}
                        className={`flex items-center gap-1 ${likedLocal[post.id] ? 'text-red-400 cursor-not-allowed' : 'hover:text-red-400'}`}
                      >
                        <Heart className="w-4 h-4" />
                        <span>{post.likes || 0}</span>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); toast({ title: 'Replies not implemented yet' }); }}
                        className="flex items-center gap-1 hover:text-blue-400"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Reply</span>
                      </button>
                      {canDeletePost(post) && onDeletePost && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onDeletePost(post.id); }}
                          className="flex items-center gap-1 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showComposeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowComposeModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="bg-gray-800 rounded-2xl w-full max-w-2xl overflow-hidden glass-effect border border-white/20"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-white/20">
                <h4 className="text-white font-semibold">Create Post</h4>
                <button className="text-white/70 hover:text-white" onClick={() => setShowComposeModal(false)}><X className="w-5 h-5" /></button>
              </div>
              <div className="p-4 space-y-4">
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder="What's on your mind? Share your worries, thoughts, or suggestions..."
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={6}
                />
                <input type="file" accept="image/*" multiple onChange={handleImageChange} className="block w-full text-white" />
                {imagePreviews.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {imagePreviews.map((src, idx) => (
                      <img key={idx} src={src} alt="Preview" className="w-20 h-20 object-cover rounded-lg" />
                    ))}
                  </div>
                )}
                <div className="flex justify-end">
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
        onClick={openComposer}
        title="Create post"
        className="fixed bottom-6 right-6 z-50 rounded-full shadow-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
        aria-label="Create post"
      >
        <Plus className="w-5 h-5" />
      </motion.button>

      {/* Full post modal */}
      <AnimatePresence>
        {showPostModal && selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowPostModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="bg-gray-800 rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-hidden glass-effect border border-white/20"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-white/20">
                <div>
                  <h4 className="text-white font-semibold">{selectedPost.author_name}</h4>
                  <p className="text-white/50 text-xs">
                    {new Date(selectedPost.created_at).toLocaleDateString()} · {new Date(selectedPost.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <button className="text-white/70 hover:text-white" onClick={() => setShowPostModal(false)}><X className="w-5 h-5" /></button>
              </div>
              <div className="p-4 space-y-4 overflow-y-auto max-h-[75vh]">
                <p className="text-white/80 whitespace-pre-wrap">{selectedPost.content}</p>
                {Array.isArray(selectedPost.images) && selectedPost.images.length > 0 && (
                  <div className="relative">
                    <img
                      src={selectedPost.images[modalImageIndex]?.url}
                      alt={selectedPost.images[modalImageIndex]?.alt || 'Post image'}
                      className="w-full max-h-[60vh] object-contain rounded-lg"
                      loading="lazy"
                    />
                    {selectedPost.images.length > 1 && (
                      <div className="absolute inset-0 flex items-center justify-between px-2">
                        <button
                          className="bg-black/50 hover:bg-black/70 text-white p-2 rounded"
                          onClick={() => setModalImageIndex((i) => (i - 1 + selectedPost.images.length) % selectedPost.images.length)}
                          aria-label="Previous image"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          className="bg-black/50 hover:bg-black/70 text-white p-2 rounded"
                          onClick={() => setModalImageIndex((i) => (i + 1) % selectedPost.images.length)}
                          aria-label="Next image"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                    {selectedPost.images.length > 1 && (
                      <div className="mt-2 text-center text-white/60 text-xs">
                        Image {modalImageIndex + 1} of {selectedPost.images.length}
                      </div>
                    )}
                  </div>
                )}
                <div className="flex items-center gap-4 text-white/70 text-sm">
                  <button
                    onClick={() => handleLikePost(selectedPost.id)}
                    disabled={!!likedLocal[selectedPost.id]}
                    className={`flex items-center gap-1 ${likedLocal[selectedPost.id] ? 'text-red-400 cursor-not-allowed' : 'hover:text-red-400'}`}
                  >
                    <Heart className="w-4 h-4" />
                    <span>{selectedPost.likes || 0}</span>
                  </button>
                  {canDeletePost(selectedPost) && onDeletePost && (
                    <button
                      onClick={() => onDeletePost(selectedPost.id)}
                      className="flex items-center gap-1 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
                {/* Replies placeholder */}
                <div className="mt-2 p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-white/60 text-sm">Replies coming soon.</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ForumView;