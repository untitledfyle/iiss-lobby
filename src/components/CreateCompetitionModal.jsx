import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button'; // Reverted to original path
import { X, Calendar, Link, FileText, Trophy } from 'lucide-react';

const CreateCompetitionModal = ({ isOpen, onClose, onSubmit, initialData = null, isEdit = false }) => {
  const [formData, setFormData] = useState(initialData || {
    title: '',
    description: '',
    deadline: '',
    form_link: '',
    category: 'academic',
    registration_fields: []
  });

  React.useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.deadline) {
      return;
    }
    onSubmit(formData);
    if (!isEdit) {
      setFormData({
        title: '',
        description: '',
        deadline: '',
        form_link: '',
        category: 'academic',
        registration_fields: []
      });
      onClose();
    }
  };

  const handleAddField = () => {
    setFormData({
      ...formData,
      registration_fields: [
        ...formData.registration_fields,
        { label: '', type: 'text' }
      ]
    });
  };

  const handleFieldChange = (idx, key, value) => {
    const updatedFields = formData.registration_fields.map((field, i) =>
      i === idx ? { ...field, [key]: value } : field
    );
    setFormData({ ...formData, registration_fields: updatedFields });
  };

  const handleRemoveField = (idx) => {
    setFormData({
      ...formData,
      registration_fields: formData.registration_fields.filter((_, i) => i !== idx)
    });
  };

  const categories = [
    { value: 'academic', label: 'Academic', color: 'from-blue-400 to-blue-600' },
    { value: 'sports', label: 'Sports', color: 'from-green-400 to-green-600' },
    { value: 'arts', label: 'Arts & Culture', color: 'from-purple-400 to-purple-600' },
    { value: 'technology', label: 'Technology', color: 'from-orange-400 to-orange-600' }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass-effect rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">{isEdit ? 'Edit Competition' : 'Create Competition'}</h2>
              </div>
              <button
                onClick={onClose}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Competition Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter competition title..."
                  required
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Category
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((category) => (
                    <button
                      key={category.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: category.value })}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        formData.category === category.value
                          ? `bg-gradient-to-r ${category.color} border-white/30 text-white`
                          : 'border-white/20 text-white/70 hover:border-white/40'
                      }`}
                    >
                      {category.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Describe the competition details, rules, and requirements..."
                  rows={4}
                  required
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2 flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  Registration Deadline *
                </label>
                <input
                  type="datetime-local"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2 flex items-center">
                  <Link className="w-4 h-4 mr-2" />
                  Google Form Registration Link (Optional)
                </label>
                <input
                  type="url"
                  value={formData.form_link}
                  onChange={(e) => setFormData({ ...formData, form_link: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://forms.google.com/..."
                />
                <p className="text-white/50 text-xs mt-1">
                  If provided, students can register through this Google Form
                </p>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2 flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Registration Fields (for students to fill)
                </label>
                <div className="space-y-3">
                  {formData.registration_fields.map((field, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={field.label}
                        onChange={e => handleFieldChange(idx, 'label', e.target.value)}
                        placeholder="Field label (e.g. Team Name)"
                        className="flex-1 bg-white/10 border border-white/20 rounded-xl p-2 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <select
                        value={field.type}
                        onChange={e => handleFieldChange(idx, 'type', e.target.value)}
                        className="bg-white/10 border border-white/20 rounded-xl p-2 text-white focus:outline-none"
                      >
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                        <option value="email">Email</option>
                        <option value="date">Date</option>
                      </select>
                      <button type="button" onClick={() => handleRemoveField(idx)} className="text-red-400 hover:text-red-600">Remove</button>
                    </div>
                  ))}
                  <button type="button" onClick={handleAddField} className="mt-2 px-3 py-1 bg-blue-500 text-white rounded-xl hover:bg-blue-600">+ Add Field</button>
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <Button
                  type="button"
                  onClick={onClose}
                  variant="outline"
                  className="glass-effect border-white/30 text-white hover:bg-white/20"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-semibold px-8"
                >
                  {isEdit ? 'Save Changes' : 'Create Competition'}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateCompetitionModal;
