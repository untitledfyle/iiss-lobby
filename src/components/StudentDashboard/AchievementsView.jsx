import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Image as ImageIcon, Loader2, Trash2, Edit, Calendar } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { toast } from '@/components/ui/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const BUCKET = 'achievements';

const AchievementsView = ({ isCouncil }) => {
  const [achievements, setAchievements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ image: null, description: '' });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, achievement: null });

  useEffect(() => {
    const fetchAchievements = async () => {
      setFetching(true);
      try {
        const { data, error } = await supabase
          .from('achievements')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) {
          toast({ 
            title: "Error fetching achievements", 
            description: error.message, 
            variant: "destructive" 
          });
        } else {
          setAchievements(data || []);
        }
      } catch (error) {
        toast({ 
          title: "Error fetching achievements", 
          description: "Failed to load achievements", 
          variant: "destructive" 
        });
      } finally {
        setFetching(false);
      }
    };
    fetchAchievements();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 5 * 1024 * 1024) { // 5MB limit
      toast({ 
        title: "File too large", 
        description: "Please select an image smaller than 5MB", 
        variant: "destructive" 
      });
      return;
    }
    setForm({ ...form, image: file });
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image || !form.description.trim()) {
      toast({ 
        title: "Missing information", 
        description: "Please provide both an image and description", 
        variant: "destructive" 
      });
      return;
    }
    
    setLoading(true);
    try {
      // 1. Upload image to Supabase Storage
      const fileExt = form.image.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(fileName, form.image);
      
      if (uploadError) {
        throw new Error('Image upload failed: ' + uploadError.message);
      }

      // 2. Get public URL
      const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
      const imageUrl = publicUrlData.publicUrl;

      // 3. Insert into achievements table
      const { data: insertData, error: insertError } = await supabase
        .from('achievements')
        .insert([{ image_url: imageUrl, description: form.description }])
        .select();
      
      if (insertError) {
        throw new Error('Failed to save achievement: ' + insertError.message);
      }

      setAchievements([insertData[0], ...achievements]);
      setForm({ image: null, description: '' });
      setPreview(null);
      setShowForm(false);
      
      toast({
        title: "Achievement Created! 🏆",
        description: "New achievement has been added successfully",
      });
    } catch (error) {
      toast({ 
        title: "Error creating achievement", 
        description: error.message, 
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAchievement = async (achievement) => {
    try {
      // Extract filename from URL for storage deletion
      const urlParts = achievement.image_url.split('/');
      const fileName = urlParts[urlParts.length - 1];
      
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .remove([fileName]);
      
      if (storageError) {
        console.warn('Failed to delete image from storage:', storageError);
      }

      // Delete from database
      const { error: dbError } = await supabase
        .from('achievements')
        .delete()
        .eq('id', achievement.id);
      
      if (dbError) {
        throw new Error('Failed to delete achievement: ' + dbError.message);
      }

      setAchievements(achievements.filter(a => a.id !== achievement.id));
      setDeleteDialog({ isOpen: false, achievement: null });
      
      toast({
        title: "Achievement Deleted",
        description: "Achievement has been removed successfully",
      });
    } catch (error) {
      toast({ 
        title: "Error deleting achievement", 
        description: error.message, 
        variant: "destructive" 
      });
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <ImageIcon className="w-7 h-7 mr-2 text-yellow-400" /> Achievements
        </h2>
        {isCouncil && (
          <Button 
            onClick={() => setShowForm((v) => !v)} 
            className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold px-6 py-2 rounded-xl flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" /> Add Achievement
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-effect rounded-2xl p-6 space-y-4 mb-6">
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">Image *</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageChange} 
              className="block w-full text-white" 
              required
            />
            <p className="text-white/60 text-xs mt-1">Maximum file size: 5MB</p>
            {preview && <img src={preview} alt="Preview" className="mt-2 rounded-xl max-h-40" />}
          </div>
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-yellow-500 resize-none"
              placeholder="Describe this achievement..."
              rows={3}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                setShowForm(false);
                setForm({ image: null, description: '' });
                setPreview(null);
              }}
              className="border-white/30 text-white hover:bg-white/20"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold px-8" 
              disabled={loading}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save'}
            </Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {fetching ? (
          <div className="col-span-full text-center py-12 glass-effect rounded-2xl">
            <Loader2 className="w-16 h-16 text-white/30 mx-auto mb-4 animate-spin" />
            <p className="text-white/60 text-lg">Loading achievements...</p>
          </div>
        ) : achievements.length === 0 ? (
          <div className="col-span-full text-center py-12 glass-effect rounded-2xl">
            <ImageIcon className="w-16 h-16 text-white/30 mx-auto mb-4" />
            <p className="text-white/60 text-lg">No achievements yet</p>
            <p className="text-white/40">Add your first achievement!</p>
          </div>
        ) : (
          achievements.map((ach) => (
            <div key={ach.id} className="glass-effect rounded-2xl p-4 flex flex-col items-center relative group">
              {isCouncil && (
                <Button
                  onClick={() => setDeleteDialog({ isOpen: true, achievement: ach })}
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500/20 hover:bg-red-500/40 text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
              <img 
                src={ach.image_url} 
                alt="Achievement" 
                className="rounded-xl mb-3 max-h-40 object-contain w-full"
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMzM0MTU1Ii8+CjxwYXRoIGQ9Ik0xMDAgNzBDMTE2LjU2OSA3MCAxMzAgODMuNDMxIDMwIDEwMEMxMzAgMTE2LjU2OSAxMTYuNTY5IDEzMCAxMDAgMTMwQzgzLjQzMSAxMzAgNzAgMTE2LjU2OSA3MCAxMEM3MCA4My40MzEgODMuNDMxIDcwIDEwMCA3MFoiIGZpbGw9IiM2QjcyODAiLz4KPC9zdmc+';
                }}
              />
              <p className="text-white/80 text-center mb-2">{ach.description}</p>
              <div className="flex items-center text-white/50 text-xs">
                <Calendar className="w-3 h-3 mr-1" />
                {formatDate(ach.created_at)}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog 
        open={deleteDialog.isOpen} 
        onOpenChange={(open) => !open && setDeleteDialog({ isOpen: false, achievement: null })}
      >
        <AlertDialogContent className="glass-effect border-red-500/50">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Achievement</AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              Are you sure you want to delete this achievement? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="glass-effect border-white/30 text-white hover:bg-white/20">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => handleDeleteAchievement(deleteDialog.achievement)}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AchievementsView; 