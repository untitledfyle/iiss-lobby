import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Image as ImageIcon, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

const BUCKET = 'achievements';

const AchievementsView = ({ isCouncil }) => {
  const [achievements, setAchievements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ image: null, description: '' });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      setFetching(true);
      const { data, error } = await supabase
        .from('achievements')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error) setAchievements(data || []);
      setFetching(false);
    };
    fetchAchievements();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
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
    if (!form.image || !form.description.trim()) return;
    setLoading(true);
    // 1. Upload image to Supabase Storage
    const fileExt = form.image.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(fileName, form.image);
    if (uploadError) {
      setLoading(false);
      alert('Image upload failed!');
      return;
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
      setLoading(false);
      alert('Failed to save achievement!');
      return;
    }
    setAchievements([insertData[0], ...achievements]);
    setForm({ image: null, description: '' });
    setPreview(null);
    setShowForm(false);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <ImageIcon className="w-7 h-7 mr-2 text-yellow-400" /> Achievements
        </h2>
        {isCouncil && (
          <Button onClick={() => setShowForm((v) => !v)} className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold px-6 py-2 rounded-xl flex items-center">
            <Plus className="w-5 h-5 mr-2" /> Add Achievement
          </Button>
        )}
      </div>
      {showForm && (
        <form onSubmit={handleSubmit} className="glass-effect rounded-2xl p-6 space-y-4 mb-6">
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">Image *</label>
            <input type="file" accept="image/*" onChange={handleImageChange} className="block w-full text-white" />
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
          <div className="flex justify-end">
            <Button type="submit" className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold px-8" disabled={loading}>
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
            <div key={ach.id} className="glass-effect rounded-2xl p-4 flex flex-col items-center">
              <img src={ach.image_url} alt="Achievement" className="rounded-xl mb-3 max-h-40 object-contain" />
              <p className="text-white/80 text-center">{ach.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AchievementsView; 