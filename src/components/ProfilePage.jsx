import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabaseClient';
import { toast } from '@/components/ui/use-toast';
import { ArrowLeft, User, Badge, GraduationCap } from 'lucide-react';

const ProfilePage = ({ user, onClose, onSaved }) => {
  const [form, setForm] = useState({ display_name: '', grade: '', section: '', email: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (!user?.id) return;
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name, grade, section, email')
        .eq('id', user.id)
        .single();
      if (error && error.code !== 'PGRST116') {
        // ignore not found; otherwise show error
        console.warn('Load profile error:', error.message);
      }
      if (!isMounted) return;
      const md = user?.metadata || user?.user_metadata || {};
      setForm({
        display_name: data?.display_name ?? md.display_name ?? user?.name ?? '',
        grade: data?.grade ?? md.grade ?? '',
        section: data?.section ?? md.section ?? '',
        email: data?.email ?? user?.email ?? ''
      });
    };
    load();
    return () => { isMounted = false; };
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        id: user.id,
        display_name: form.display_name,
        grade: form.grade,
        section: form.section,
        email: form.email,
      };
      const { data: upserted, error: upsertError, status: upsertStatus } = await supabase
        .from('profiles')
        .upsert(payload, { onConflict: 'id' })
        .select(); // ensure returning rows for confirmation
      if (upsertError) throw upsertError;

      // Verify by reading back (helps catch RLS/policy issues visually)
      const { data: verify, error: verifyError } = await supabase
        .from('profiles')
        .select('display_name, grade, section, email')
        .eq('id', user.id)
        .single();
      if (verifyError) throw verifyError;

      toast({ title: 'Profile updated', description: 'Your defaults were saved.' });
      onSaved?.({ ...form });
      onClose?.();
    } catch (err) {
      console.error('[ProfilePage] Save error:', err);
      const msg = (err && (err.message || err.error_description)) || 'Unknown error';
      toast({ title: 'Update failed', description: msg, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {user?.picture ? (
            <img src={user.picture} alt={user.name} className="w-12 h-12 rounded-full border-2 border-blue-400" />
          ) : (
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center border-2 border-blue-400">
              <User className="w-6 h-6 text-white" />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-white">Profile</h1>
            <p className="text-white/70 text-sm">{user?.email}</p>
          </div>
        </div>
        <Button onClick={onClose} variant="outline" className="glass-effect border-white/30 text-white hover:bg-white/20">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2 flex items-center gap-2">
            <Badge className="w-4 h-4" /> Default Name
          </label>
          <input
            type="text"
            value={form.display_name}
            onChange={(e) => setForm({ ...form, display_name: e.target.value })}
            placeholder="Your preferred name"
            className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">Email (for notifications)</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="your@email.com"
            className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2 flex items-center gap-2">
              <GraduationCap className="w-4 h-4" /> Grade
            </label>
            <input
              type="text"
              value={form.grade}
              onChange={(e) => setForm({ ...form, grade: e.target.value })}
              placeholder="e.g., 10"
              className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">Section</label>
            <input
              type="text"
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
              placeholder="e.g., A"
              className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} className="glass-effect border-white/30 text-white hover:bg-white/20">
            Cancel
          </Button>
          <Button type="submit" className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold px-8" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
