import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Image as ImageIcon, Loader2, Trash2, Edit, Calendar, Grid, Layout, ArrowUp, ArrowDown, X, ChevronLeft, ChevronRight } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const BUCKET = 'forum';

// Generate a unique filename to avoid collisions
const generateUniqueFileName = (file) => {
  const ext = (file.name || '').split('.').pop() || 'jpg';
  const rand = Math.random().toString(36).slice(2, 8);
  return `ach_${Date.now()}_${rand}.${ext}`;
};

const AchievementsView = ({ isCouncil }) => {
  const [achievements, setAchievements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ 
    images: [], 
    description: '', 
    title: '', 
    category: 'general',
    layout_type: 'masonry',
    student_name: '',
    grade_section: '',
    admin_no: '',
    content_type: 'achievements'
  });
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, achievement: null });
  const [carouselIndex, setCarouselIndex] = useState({});
  const [selectedTab, setSelectedTab] = useState('all');
  const [lightbox, setLightbox] = useState({ open: false, images: [], index: 0, title: '', description: '' });
  const [openCard, setOpenCard] = useState({ open: false, achievement: null });
  const [openCardIndex, setOpenCardIndex] = useState(0);
  const [editDialog, setEditDialog] = useState({ isOpen: false, achievement: null });
  const [editForm, setEditForm] = useState({
    title: '',
    category: 'general',
    content_type: 'achievements',
    description: '',
    student_name: '',
    grade_section: '',
    admin_no: ''
  });
  const [editFiles, setEditFiles] = useState([]);
  const [editPreviews, setEditPreviews] = useState([]);
  const [savingEdit, setSavingEdit] = useState(false);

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

  useEffect(() => {
    const onKeyDown = (e) => {
      if (lightbox.open) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setLightbox({ open: false, images: [], index: 0, title: '', description: '' });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (lightbox.images?.length > 0) {
            setLightbox((lb) => ({
              ...lb,
              index: (lb.index - 1 + lb.images.length) % lb.images.length
            }));
          }
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (lightbox.images?.length > 0) {
            setLightbox((lb) => ({
              ...lb,
              index: (lb.index + 1) % lb.images.length
            }));
          }
        }
      } else if (openCard.open) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setOpenCard({ open: false, achievement: null });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const imgs = openCard.achievement?.images || [];
          if (imgs.length > 0) {
            setOpenCardIndex((i) => (i - 1 + imgs.length) % imgs.length);
          }
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          const imgs = openCard.achievement?.images || [];
          if (imgs.length > 0) {
            setOpenCardIndex((i) => (i + 1) % imgs.length);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox.open, openCard.open, openCard.achievement]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate file sizes and limit to 10 images
    const validFiles = files.filter(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast({ 
          title: "File too large", 
          description: `${file.name} is larger than 5MB`, 
          variant: "destructive" 
        });
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    // Check total image limit
    if (previews.length + validFiles.length > 10) {
      toast({ 
        title: "Too many images", 
        description: "Maximum 10 images allowed", 
        variant: "destructive" 
      });
      return;
    }

    // Create previews for new images
    const newPreviews = validFiles.map((file, index) => ({
      id: Date.now() + index,
      file,
      preview: URL.createObjectURL(file),
      alt: file.name
    }));

    setPreviews([...previews, ...newPreviews]);
    setForm(prev => ({
      ...prev,
      images: [...prev.images, ...validFiles]
    }));
  };

  const removeImage = (index) => {
    setPreviews(prev => {
      const newPreviews = prev.filter((_, i) => i !== index);
      return newPreviews;
    });
    setForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const moveImage = (fromIndex, direction) => {
    const newPreviews = [...previews];
    const newImages = [...form.images];
    
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    
    if (toIndex >= 0 && toIndex < newPreviews.length) {
      [newPreviews[fromIndex], newPreviews[toIndex]] = [newPreviews[toIndex], newPreviews[fromIndex]];
      [newImages[fromIndex], newImages[toIndex]] = [newImages[toIndex], newImages[fromIndex]];
      
      setPreviews(newPreviews);
      setForm(prev => ({ ...prev, images: newImages }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      form.images.length === 0 ||
      !form.description.trim() ||
      (form.content_type === 'achievements' && (
        !form.student_name.trim() ||
        !form.grade_section.trim() ||
        !form.admin_no.trim()
      ))
    ) {
      toast({ 
        title: "Missing information", 
        description: form.content_type === 'achievements'
          ? "Please fill Name, Grade Section, Admin No., Description, and add at least one image"
          : "Please fill Description and add at least one image",
        variant: "destructive" 
      });
      return;
    }
    
    setLoading(true);
    try {
      // Ensure user is authenticated before attempting storage uploads
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session) {
        toast({ 
          title: "Not signed in", 
          description: "Please sign in again and retry the upload.", 
          variant: "destructive" 
        });
        setLoading(false);
        return;
      }
      // Upload all images
      const uploadedImages = [];
      
      for (let i = 0; i < form.images.length; i++) {
        const file = form.images[i];
        const fileName = generateUniqueFileName(file);
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
          });
        
        if (uploadError) {
          console.error('Supabase upload error:', uploadError);
          throw new Error(`Image upload failed: ${uploadError.message}`);
        }

        const path = uploadData?.path || fileName;
        // Try public URL first (works only if bucket is public)
        const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(path);
        let finalUrl = publicUrlData?.publicUrl;
        // If bucket is private, fall back to a long-lived signed URL
        if (!finalUrl) {
          const { data: signedData, error: signedError } = await supabase.storage
            .from(BUCKET)
            .createSignedUrl(path, 60 * 60 * 24 * 30); // 30 days
          if (signedError) {
            console.error('Failed to create signed URL:', signedError);
            throw new Error('Failed to get image URL');
          }
          finalUrl = signedData?.signedUrl;
        }

        uploadedImages.push({
          url: finalUrl,
          alt: previews[i]?.alt || `Image ${i + 1}`,
          order: i
        });
      }

      // Insert into achievements table
      const achievementData = {
        images: uploadedImages,
        description: form.description,
        title: form.title || null,
        category: form.category,
        layout_type: form.layout_type,
        student_name: form.content_type === 'achievements' ? form.student_name : null,
        grade_section: form.content_type === 'achievements' ? form.grade_section : null,
        admin_no: form.content_type === 'achievements' ? form.admin_no : null,
        content_type: form.content_type || 'achievements'
      };

      const { data: insertData, error: insertError } = await supabase
        .from('achievements')
        .insert([achievementData])
        .select();
      
      if (insertError) {
        throw new Error('Failed to save achievement: ' + insertError.message);
      }

      setAchievements([insertData[0], ...achievements]);
      setForm({ 
        images: [], 
        description: '', 
        title: '', 
        category: 'general',
        layout_type: 'masonry',
        student_name: '',
        grade_section: '',
        admin_no: '',
        content_type: 'achievements'
      });
      setPreviews([]);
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
      // Delete all images from storage
      const imageUrls = achievement.images || [];
      for (const image of imageUrls) {
        const urlParts = image.url.split('/');
        const fileName = urlParts[urlParts.length - 1];
        
        const { error: storageError } = await supabase.storage
          .from(BUCKET)
          .remove([fileName]);
        
        if (storageError) {
          console.warn('Failed to delete image from storage:', storageError);
        }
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

  const handleEditFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setEditFiles(files);
    setEditPreviews(files.map((f) => ({ url: URL.createObjectURL(f), alt: f.name })));
  };

  const handleSaveEdit = async () => {
    if (!editDialog.achievement) return;
    setSavingEdit(true);
    try {
      const id = editDialog.achievement.id;
      let imagesPayload = editDialog.achievement.images || [];

      // If user selected new files, upload and replace images array
      if (editFiles.length > 0) {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData?.session) {
          toast({ title: 'Not signed in', description: 'Please sign in again.', variant: 'destructive' });
          setSavingEdit(false);
          return;
        }

        const uploaded = [];
        for (let i = 0; i < editFiles.length; i++) {
          const file = editFiles[i];
          const fileName = generateUniqueFileName(file);
          const { data: uploadData, error: uploadErr } = await supabase.storage
            .from(BUCKET)
            .upload(fileName, file, { cacheControl: '3600', upsert: false });
          if (uploadErr) throw new Error(`Image upload failed: ${uploadErr.message}`);
          const path = uploadData?.path || fileName;
          const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
          let url = pub?.publicUrl;
          if (!url) {
            const { data: signed, error: sErr } = await supabase.storage
              .from(BUCKET)
              .createSignedUrl(path, 60 * 60 * 24 * 30);
            if (sErr) throw new Error('Failed to get image URL');
            url = signed.signedUrl;
          }
          uploaded.push({ url, alt: file.name, order: i });
        }
        imagesPayload = uploaded;
      }

      const payload = {
        title: editForm.title || null,
        category: editForm.category,
        content_type: editForm.content_type || 'achievements',
        description: editForm.description || '',
        student_name: editForm.content_type === 'achievements' ? (editForm.student_name || null) : null,
        grade_section: editForm.content_type === 'achievements' ? (editForm.grade_section || null) : null,
        admin_no: editForm.content_type === 'achievements' ? (editForm.admin_no || null) : null,
        layout_type: editDialog.achievement.layout_type || 'masonry',
        images: imagesPayload,
      };

      const { data, error } = await supabase
        .from('achievements')
        .update(payload)
        .eq('id', id)
        .select();
      if (error) throw error;
      if (data && data[0]) {
        setAchievements((arr) => arr.map((a) => (a.id === id ? data[0] : a)));
        toast({ title: 'Achievement Updated', description: 'Changes have been saved.' });
      }
      setEditDialog({ isOpen: false, achievement: null });
      setEditFiles([]);
      setEditPreviews([]);
    } catch (err) {
      toast({ title: 'Error updating achievement', description: err.message, variant: 'destructive' });
    } finally {
      setSavingEdit(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderImages = (achievement, mode = 'card') => {
    const images = achievement.images || [];
    const layout = achievement.layout_type || 'grid';

    switch (layout) {
      case 'carousel':
        const idx = carouselIndex[achievement.id] || 0;
        const showPrev = idx > 0;
        const showNext = idx < images.length - 1;
        return (
          <div className="relative overflow-hidden rounded-xl group">
            <div className="w-full h-48 flex items-center justify-center">
              <img
                src={images[idx]?.url}
                alt={images[idx]?.alt || `Image ${idx + 1}`}
                className="w-full h-48 object-cover rounded-xl select-none"
                draggable={false}
                onClick={() => {
                  if (mode === 'modal') {
                    setLightbox({ open: true, images, index: idx, title: achievement.title || '', description: achievement.description || '' });
                  } else {
                    setOpenCard({ open: true, achievement });
                  }
                }}
                onError={e => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMzM0MTU1Ii8+CjxwYXRoIGQ9Ik0xMDAgNzBDMTE2LjU2OSA3MCAxMzAgODMuNDMxIDMwIDEwMEMxMzAgMTE2LjU2OSAxMTYuNTY5IDEzMCAxMDAgMTMwQzgzLjQzMSAxMzAgNzAgMTE2LjU2OSA3MCAxMEM3MCA4My40MzEgODMuNDMxIDcwIDEwMCA3MFoiIGZpbGw9IiM2QjcyODAiLz4KPC9zdmc+';
                }}
              />
            </div>
            {/* Navigation Buttons */}
            {showPrev && (
              <button
                type="button"
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                style={{ width: 24, height: 24 }}
                onClick={e => {
                  e.stopPropagation();
                  setCarouselIndex(prev => ({ ...prev, [achievement.id]: idx - 1 }));
                }}
                aria-label="Previous"
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/></svg>
              </button>
            )}
            {showNext && (
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                style={{ width: 24, height: 24 }}
                onClick={e => {
                  e.stopPropagation();
                  setCarouselIndex(prev => ({ ...prev, [achievement.id]: idx + 1 }));
                }}
                aria-label="Next"
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
              </button>
            )}
            {/* Dots */}
            {images.length > 1 && (
              <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1 z-10">
                {images.map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full ${i === idx ? 'bg-white' : 'bg-white/50'}`}
                    style={{ transition: 'background 0.2s' }}
                  />
                ))}
              </div>
            )}
            {/* Hide scrollbar */}
            <style>{`.group::-webkit-scrollbar{display:none}`}</style>
          </div>
        );

      case 'masonry':
        return (
          <div className="columns-2 gap-2">
            {images.map((image, index) => (
              <div key={index} className="break-inside-avoid mb-2">
                <img 
                  src={image.url} 
                  alt={image.alt || `Image ${index + 1}`}
                  className="w-full rounded-lg cursor-zoom-in"
                  onClick={() => {
                    if (mode === 'modal') {
                      setLightbox({ open: true, images, index, title: achievement.title || '', description: achievement.description || '' });
                    } else {
                      setOpenCard({ open: true, achievement });
                    }
                  }}
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMzM0MTU1Ii8+CjxwYXRoIGQ9Ik0xMDAgNzBDMTE2LjU2OSA3MCAxMzAgODMuNDMxIDMwIDEwMEMxMzAgMTE2LjU2OSAxMTYuNTY5IDEzMCAxMDAgMTMwQzgzLjQzMSAxMzAgNzAgMTE2LjU2OSA3MCAxMEM3MCA4My40MzEgODMuNDMxIDcwIDEwMCA3MFoiIGZpbGw9IiM2QjcyODAiLz4KPC9zdmc+';
                  }}
                />
              </div>
            ))}
          </div>
        );

      case 'single':
        return images.length > 0 ? (
          <img 
            src={images[0].url} 
            alt={images[0].alt || "Achievement image"}
            className="w-full h-48 object-cover rounded-xl cursor-zoom-in"
            onClick={() => {
              if (mode === 'modal') {
                setLightbox({ open: true, images, index: 0, title: achievement.title || '', description: achievement.description || '' });
              } else {
                setOpenCard({ open: true, achievement });
              }
            }}
            onError={(e) => {
              e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMzM0MTU1Ii8+CjxwYXRoIGQ9Ik0xMDAgNzBDMTE2LjU2OSA3MCAxMzAgODMuNDMxIDMwIDEwMEMxMzAgMTE2LjU2OSAxMTYuNTY5IDEzMCAxMDAgMTMwQzgzLjQzMSAxMzAgNzAgMTE2LjU2OSA3MCAxMEM3MCA4My40MzEgODMuNDMxIDcwIDEwMCA3MFoiIGZpbGw9IiM2QjcyODAiLz4KPC9zdmc+';
            }}
          />
        ) : null;

      default: // grid
        return (
          <div className="grid grid-cols-2 gap-2">
            {images.map((image, index) => (
              <img 
                key={index}
                src={image.url} 
                alt={image.alt || `Image ${index + 1}`}
                className="w-full h-24 object-cover rounded-lg cursor-zoom-in"
                onClick={() => {
                  if (mode === 'modal') {
                    setLightbox({ open: true, images, index, title: achievement.title || '' });
                  } else {
                    setOpenCard({ open: true, achievement });
                  }
                }}
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMzM0MTU1Ii8+CjxwYXRoIGQ9Ik0xMDAgNzBDMTE2LjU2OSA3MCAxMzAgODMuNDMxIDMwIDEwMEMxMzAgMTE2LjU2OSAxMTYuNTY5IDEzMCAxMDAgMTMwQzgzLjQzMSAxMzAgNzAgMTE2LjU2OSA3MCAxMEM3MCA4My40MzEgODMuNDMxIDcwIDEwMCA3MFoiIGZpbGw9IiM2QjcyODAiLz4KPC9zdmc+';
                }}
              />
            ))}
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <ImageIcon className="w-7 h-7 mr-2 text-yellow-400" /> Gallery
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

      <div className="flex items-center gap-2 mb-4">
        {[
          { key: 'all', label: 'All' },
          { key: 'achievements', label: 'Achievements' },
          { key: 'photos', label: 'Photos' },
          { key: 'events', label: 'Events' }
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setSelectedTab(t.key)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${selectedTab === t.key ? 'bg-white/20 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-effect rounded-2xl p-6 space-y-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">Title (Optional)</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                placeholder="Achievement title..."
              />
            </div>
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">Category</label>
              <Select value={form.category} onValueChange={(value) => setForm({ ...form, category: value })}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="academic">Academic</SelectItem>
                  <SelectItem value="sports">Sports</SelectItem>
                  <SelectItem value="arts">Arts</SelectItem>
                  <SelectItem value="technology">Technology</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">Type</label>
              <Select value={form.content_type} onValueChange={(value) => setForm({ ...form, content_type: value })}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="achievements">Achievements</SelectItem>
                  <SelectItem value="photos">Photos</SelectItem>
                  <SelectItem value="events">Events</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {form.content_type === 'achievements' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Name *</label>
                <input
                  type="text"
                  value={form.student_name}
                  onChange={(e) => setForm({ ...form, student_name: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Student full name"
                  required
                />
              </div>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Grade Section *</label>
                <input
                  type="text"
                  value={form.grade_section}
                  onChange={(e) => setForm({ ...form, grade_section: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="e.g., Grade 10 - A"
                  required
                />
              </div>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Admin No. *</label>
                <input
                  type="text"
                  value={form.admin_no}
                  onChange={(e) => setForm({ ...form, admin_no: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Student admin no."
                  required
                />
              </div>
              
            </div>
          )}

          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">Images *</label>
            <input 
              type="file" 
              accept="image/*" 
              multiple
              onChange={handleImageChange} 
              className="block w-full text-white" 
              required
            />
            <p className="text-white/60 text-xs mt-1">Maximum 10 images, 5MB each. Drag to reorder.</p>
            
            {previews.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-white/80 text-sm">Selected Images ({previews.length}/10):</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {previews.map((preview, index) => (
                    <div key={preview.id} className="relative group">
                      <img 
                        src={preview.preview} 
                        alt={preview.alt}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                        <div className="flex space-x-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => moveImage(index, 'up')}
                            disabled={index === 0}
                            className="text-white hover:bg-white/20"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => moveImage(index, 'down')}
                            disabled={index === previews.length - 1}
                            className="text-white hover:bg-white/20"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => removeImage(index)}
                            className="text-white hover:bg-red-500/20"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          

          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-yellow-500 resize-none"
              placeholder="Describe this item..."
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
                setForm({ 
                  images: [], 
                  description: '', 
                  title: '', 
                  category: 'general',
                  layout_type: 'masonry',
                  student_name: '',
                  grade_section: '',
                  admin_no: '',
                  content_type: 'achievements'
                });
                setPreviews([]);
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

      {fetching ? (
        <div className="text-center py-12 glass-effect rounded-2xl">
          <Loader2 className="w-16 h-16 text-white/30 mx-auto mb-4 animate-spin" />
          <p className="text-white/60 text-lg">Loading achievements...</p>
        </div>
      ) : achievements.length === 0 ? (
        <div className="text-center py-12 glass-effect rounded-2xl">
          <ImageIcon className="w-16 h-16 text-white/30 mx-auto mb-4" />
          <p className="text-white/60 text-lg">No achievements yet</p>
          <p className="text-white/40">Add your first achievement!</p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 md:columns-3 gap-6">
          {achievements
            .filter((a) => {
              const t = (a.content_type || 'achievements').toLowerCase();
              if (selectedTab === 'all') return true;
              if (selectedTab === 'achievements') return t === 'achievements';
              if (selectedTab === 'photos') return t === 'photos';
              if (selectedTab === 'events') return t === 'events';
              return true;
            })
            .map((ach) => (
            <div
              key={ach.id}
              className="break-inside-avoid mb-6 glass-effect rounded-2xl p-4 flex flex-col relative group"
            >
              {/* top overlay actions removed; actions now at the bottom */}

              <div
                className="cursor-pointer"
                onClick={() => { setOpenCard({ open: true, achievement: ach }); setOpenCardIndex(0); }}
              >
                {renderImages(ach)}

                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1">
                    {ach.title && (
                      <h3 className="text-white font-semibold">{ach.title}</h3>
                    )}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-white/70 capitalize">
                      {(ach.content_type || 'achievements')}
                    </span>
                  </div>
                  <p className="text-white/80 text-center mb-2">{ach.description}</p>
                  <div className="text-white/80 text-xs mb-2 flex flex-wrap gap-3 justify-center">
                    <span><strong className="text-white/70">Name:</strong> {ach.student_name || '-'}</span>
                    <span><strong className="text-white/70">Grade Section:</strong> {ach.grade_section || '-'}</span>
                    <span><strong className="text-white/70">Admin No.:</strong> {ach.admin_no || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between text-white/50 text-xs">
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {formatDate(ach.created_at)}
                    </div>
                    <div className="flex items-center">
                      <Layout className="w-3 h-3 mr-1" />
                      {ach.layout_type || 'grid'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {openCard.open && openCard.achievement && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpenCard({ open: false, achievement: null })}
        >
          <div
            className="relative w-full max-w-5xl max-h-[90vh] glass-effect rounded-2xl border border-white/20 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-white/20">
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-white/70 capitalize">
                  {(openCard.achievement.content_type || 'achievements')}
                </span>
                {openCard.achievement.title && (
                  <h4 className="text-white font-semibold">{openCard.achievement.title}</h4>
                )}
              </div>
              <div className="flex items-center gap-2">
                {isCouncil && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditDialog({ isOpen: true, achievement: openCard.achievement });
                      setEditForm({
                        title: openCard.achievement.title || '',
                        category: openCard.achievement.category || 'general',
                        content_type: (openCard.achievement.content_type || 'achievements'),
                        description: openCard.achievement.description || '',
                        student_name: openCard.achievement.student_name || '',
                        grade_section: openCard.achievement.grade_section || '',
                        admin_no: openCard.achievement.admin_no || ''
                      });
                      setEditFiles([]);
                      setEditPreviews([]);
                      setOpenCard({ open: false, achievement: null });
                    }}
                    className="border-white/30 text-white hover:bg-white/10"
                  >
                    Edit
                  </Button>
                )}
                <button className="text-white/80 hover:text-white" onClick={() => setOpenCard({ open: false, achievement: null })} aria-label="Close">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4 space-y-4 overflow-y-auto max-h-[80vh]">
              {/* Single-image viewer with navigation */}
              {Array.isArray(openCard.achievement.images) && openCard.achievement.images.length > 0 && (
                <div className="relative">
                  <img
                    src={openCard.achievement.images[openCardIndex]?.url}
                    alt={openCard.achievement.images[openCardIndex]?.alt || 'Image'}
                    className="w-full max-h-[60vh] object-contain rounded-xl"
                  />
                  {openCard.achievement.images.length > 1 && (
                    <>
                      <button
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded"
                        onClick={() => setOpenCardIndex((i) => (i - 1 + openCard.achievement.images.length) % openCard.achievement.images.length)}
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded"
                        onClick={() => setOpenCardIndex((i) => (i + 1) % openCard.achievement.images.length)}
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <div className="mt-2 text-center text-white/60 text-xs">
                        Image {openCardIndex + 1} of {openCard.achievement.images.length}
                      </div>
                    </>
                  )}
                </div>
              )}
              {openCard.achievement.description && (
                <div className="text-white/90 whitespace-pre-wrap">
                  {openCard.achievement.description}
                </div>
              )}
              <div className="flex items-center justify-between text-white/50 text-xs">
                <div className="flex items-center">
                  <Calendar className="w-3 h-3 mr-1" />
                  {new Date(openCard.achievement.created_at).toLocaleDateString()}
                </div>
                <div className="flex items-center">
                  <Layout className="w-3 h-3 mr-1" />
                  {openCard.achievement.layout_type || 'masonry'}
                </div>
              </div>
            </div>
            {isCouncil && (
              <div className="mt-3 flex justify-end items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const a = openCard.achievement;
                    setEditDialog({ isOpen: true, achievement: a });
                    setEditForm({
                      title: a.title || '',
                      category: a.category || 'general',
                      content_type: (a.content_type || 'achievements'),
                      description: a.description || '',
                      student_name: a.student_name || '',
                      grade_section: a.grade_section || '',
                      admin_no: a.admin_no || ''
                    });
                    setEditFiles([]);
                    setEditPreviews([]);
                  }}
                  className="px-3 py-1.5 text-sm rounded-md bg-white/20 hover:bg-white/30 text-white border border-white/30"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setDeleteDialog({ isOpen: true, achievement: openCard.achievement }); }}
                  className="px-3 py-1.5 text-sm rounded-md bg-red-500/50 hover:bg-red-500/70 text-white border border-red-300/50 flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {lightbox.open && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightbox({ open: false, images: [], index: 0, title: '', description: '' })}
        >
          <div className="relative w-full max-w-5xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <button
              className="absolute top-2 right-2 text-white/80 hover:text-white"
              onClick={() => setLightbox({ open: false, images: [], index: 0, title: '', description: '' })}
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
            {lightbox.images.length > 1 && (
              <>
                <button
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded"
                  onClick={() => setLightbox((lb) => ({ ...lb, index: (lb.index - 1 + lb.images.length) % lb.images.length }))}
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded"
                  onClick={() => setLightbox((lb) => ({ ...lb, index: (lb.index + 1) % lb.images.length }))}
                  aria-label="Next image"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
            <div className="flex flex-col gap-3">
              <img
                src={lightbox.images[lightbox.index]?.url}
                alt={lightbox.images[lightbox.index]?.alt || lightbox.title || 'Image'}
                className="w-full max-h-[65vh] object-contain rounded-xl shadow-2xl"
              />
              {lightbox.images.length > 1 && (
                <div className="text-center text-white/70 text-sm">
                  Image {lightbox.index + 1} of {lightbox.images.length}
                </div>
              )}
              {lightbox.description && (
                <div className="text-white/90 text-sm sm:text-base whitespace-pre-wrap max-h-[20vh] overflow-y-auto pr-1">
                  {lightbox.description}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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
            <AlertDialogCancel className="glass-effect border-white/30 text-white hover:bg:white/20">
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

      {/* Edit Achievement Dialog */}
      <AlertDialog 
        open={editDialog.isOpen} 
        onOpenChange={(open) => { if (!open) { setEditDialog({ isOpen: false, achievement: null }); setEditFiles([]); setEditPreviews([]); } }}
      >
        <AlertDialogContent className="glass-effect">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Edit Achievement</AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              Update details. Uploading new images will replace the existing gallery for this item.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-white/80 text-sm mb-1">Title</label>
                <input className="w-full bg-white/10 border border-white/20 rounded-lg p-2 text-white" value={editForm.title} onChange={(e)=>setEditForm(v=>({...v,title:e.target.value}))} />
              </div>
              <div>
                <label className="block text-white/80 text-sm mb-1">Category</label>
                <select className="w-full bg-white/10 border border-white/20 rounded-lg p-2 text-white" value={editForm.category} onChange={(e)=>setEditForm(v=>({...v,category:e.target.value}))}>
                  <option value="general">General</option>
                  <option value="academic">Academic</option>
                  <option value="sports">Sports</option>
                  <option value="arts">Arts</option>
                  <option value="technology">Technology</option>
                </select>
              </div>
              <div>
                <label className="block text-white/80 text-sm mb-1">Type</label>
                <select className="w-full bg-white/10 border border-white/20 rounded-lg p-2 text-white" value={editForm.content_type} onChange={(e)=>setEditForm(v=>({...v,content_type:e.target.value}))}>
                  <option value="achievements">Achievements</option>
                  <option value="photos">Photos</option>
                  <option value="events">Events</option>
                </select>
              </div>
            </div>
            {editForm.content_type === 'achievements' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-white/80 text-sm mb-1">Name</label>
                  <input className="w-full bg-white/10 border border-white/20 rounded-lg p-2 text-white" value={editForm.student_name} onChange={(e)=>setEditForm(v=>({...v,student_name:e.target.value}))} />
                </div>
                <div>
                  <label className="block text-white/80 text-sm mb-1">Grade Section</label>
                  <input className="w-full bg-white/10 border border-white/20 rounded-lg p-2 text-white" value={editForm.grade_section} onChange={(e)=>setEditForm(v=>({...v,grade_section:e.target.value}))} />
                </div>
                <div>
                  <label className="block text-white/80 text-sm mb-1">Admin No.</label>
                  <input className="w-full bg-white/10 border border-white/20 rounded-lg p-2 text-white" value={editForm.admin_no} onChange={(e)=>setEditForm(v=>({...v,admin_no:e.target.value}))} />
                </div>
              </div>
            )}
            <div>
              <label className="block text-white/80 text-sm mb-1">Description</label>
              <textarea className="w-full bg-white/10 border border-white/20 rounded-lg p-2 text-white" rows={3} value={editForm.description} onChange={(e)=>setEditForm(v=>({...v,description:e.target.value}))} />
            </div>
            <div>
              <label className="block text-white/80 text-sm mb-1">Replace Images (optional)</label>
              <input type="file" accept="image/*" multiple onChange={handleEditFileChange} className="block w-full text-white" />
              {editPreviews.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {editPreviews.map((p, i) => (
                    <img key={i} src={p.url} alt={p.alt} className="w-20 h-20 object-cover rounded" />
                  ))}
                </div>
              )}
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel className="glass-effect border-white/30 text-white hover:bg-white/20">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSaveEdit} className="bg-blue-500 hover:bg-blue-600 text-white" disabled={savingEdit}>
              {savingEdit ? 'Saving…' : 'Save Changes'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AchievementsView; 