import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button'; // Reverted to original path
import { X, Calendar, Link, FileText, Trophy } from 'lucide-react';
import { Listbox } from '@headlessui/react';

const CreateCompetitionModal = ({ isOpen, onClose, onSubmit, initialData = null, isEdit = false }) => {
  const defaultFields = [
    { label: 'Name', type: 'text' },
    { label: 'Grade Section', type: 'text' },
    { label: 'Admin No.', type: 'text' }
  ];

  const [formData, setFormData] = useState(() => {
    const base = initialData || {};
    return {
      title: base.title || '',
      description: base.description || '',
      deadline: base.deadline || '',
      category: base.category || 'academic',
      grade_range: base.grade_range && typeof base.grade_range === 'object'
        ? { min: base.grade_range.min ?? 1, max: base.grade_range.max ?? 12 }
        : { min: 1, max: 12 },
      registration_fields: Array.isArray(base.registration_fields) && base.registration_fields.length
        ? base.registration_fields
        : defaultFields,
      attachmentsFiles: []
    };
  });

  const [descExpanded, setDescExpanded] = useState(false);
  const [showDescPreview, setShowDescPreview] = useState(false);
  const descRef = useRef(null);

  React.useEffect(() => {
    const el = descRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 600)}px`;
  }, [formData.description, descExpanded, isOpen]);

  const renderDescPreview = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const lines = String(text).split(/\n+/);
    return (
      <div className="mt-3 p-3 bg-white/5 border border-white/10 rounded-lg text-white/80 max-h-64 overflow-auto">
        {lines.map((line, i) => (
          <p key={i} className="mb-2 last:mb-0 break-words">
            {line.split(urlRegex).map((part, idx) =>
              /^https?:\/\//.test(part) ? (
                <a
                  key={idx}
                  href={part}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-300 underline break-all hover:text-blue-200"
                >
                  {part}
                </a>
              ) : (
                <React.Fragment key={idx}>{part}</React.Fragment>
              )
            )}
          </p>
        ))}
      </div>
    );
  };

  const insertAtSelection = (before = '', after = '', placeholder = '') => {
    const el = descRef.current;
    if (!el) return;
    const { selectionStart, selectionEnd, value } = el;
    const hasSelection = selectionStart !== null && selectionEnd !== null && selectionStart !== selectionEnd;
    const selected = hasSelection ? value.slice(selectionStart, selectionEnd) : placeholder;
    const newValue = value.slice(0, selectionStart) + before + selected + after + value.slice(selectionEnd);
    setFormData({ ...formData, description: newValue });
    // restore caret
    requestAnimationFrame(() => {
      const pos = selectionStart + before.length + selected.length + (hasSelection ? 0 : 0);
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  const applyList = (ordered = false) => {
    const el = descRef.current;
    if (!el) return;
    const { selectionStart, selectionEnd, value } = el;
    const block = value.slice(selectionStart, selectionEnd) || 'List item 1\nList item 2';
    const lines = block.split(/\n/).map((l, i) => `${ordered ? `${i + 1}.` : '-'} ${l.replace(/^[-*\d.]+\s+/, '')}`);
    const newValue = value.slice(0, selectionStart) + lines.join('\n') + value.slice(selectionEnd);
    setFormData({ ...formData, description: newValue });
    requestAnimationFrame(() => {
      const pos = selectionStart + lines.join('\n').length;
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  // Normalize ISO datetime to input[type="datetime-local"] format (YYYY-MM-DDTHH:mm)
  const toDatetimeLocal = (value) => {
    if (!value) return '';
    try {
      const d = new Date(value);
      if (isNaN(d.getTime())) return value; // fallback if already in correct format
      const pad = (n) => String(n).padStart(2, '0');
      const yyyy = d.getFullYear();
      const mm = pad(d.getMonth() + 1);
      const dd = pad(d.getDate());
      const hh = pad(d.getHours());
      const mi = pad(d.getMinutes());
      return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
    } catch (_) {
      return value;
    }
  };

  React.useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        ...initialData,
        deadline: toDatetimeLocal(initialData.deadline),
        grade_range: initialData.grade_range !== null ? initialData.grade_range : { min: 1, max: 12 },
        registration_fields: Array.isArray(initialData.registration_fields) && initialData.registration_fields.length
          ? initialData.registration_fields
          : [
              { label: 'Name', type: 'text' },
              { label: 'Grade Section', type: 'text' },
              { label: 'Admin No.', type: 'text' }
            ],
        attachmentsFiles: []
      }));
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
        category: 'academic',
        grade_range: { min: 1, max: 12 },
        registration_fields: [
          { label: 'Name', type: 'text' },
          { label: 'Grade Section', type: 'text' },
          { label: 'Admin No.', type: 'text' }
        ],
        attachmentsFiles: []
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

  const handleAttachmentsChange = (e) => {
    const files = Array.from(e.target.files || []);
    // Optional: basic size limit 10MB per file
    const valid = files.filter(f => f.size <= 10 * 1024 * 1024);
    setFormData({
      ...formData,
      attachmentsFiles: [...(formData.attachmentsFiles || []), ...valid]
    });
  };

  const handleRemoveAttachment = (index) => {
    const next = [...(formData.attachmentsFiles || [])];
    next.splice(index, 1);
    setFormData({ ...formData, attachmentsFiles: next });
  };

  const categories = [
    { value: 'academic', label: 'Academic', color: 'from-blue-400 to-blue-600' },
    { value: 'sports', label: 'Sports', color: 'from-green-400 to-green-600' },
    { value: 'arts', label: 'Arts & Culture', color: 'from-purple-400 to-purple-600' },
    { value: 'technology', label: 'Technology', color: 'from-orange-400 to-orange-600' }
  ];

  const fieldTypes = [
    { value: 'text', label: 'Text' },
    { value: 'number', label: 'Number' },
    { value: 'email', label: 'Email' },
    { value: 'date', label: 'Date' },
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
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-white/80 text-sm font-medium">
                    Description *
                  </label>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setShowDescPreview(p => !p)} className="text-xs px-2 py-1 bg-white/10 border border-white/20 rounded-md text-white/80 hover:bg-white/20">
                      {showDescPreview ? 'Hide Preview' : 'Preview'}
                    </button>
                    <button type="button" onClick={() => setDescExpanded(e => !e)} className="text-xs px-2 py-1 bg-white/10 border border-white/20 rounded-md text-white/80 hover:bg-white/20">
                      {descExpanded ? 'Collapse' : 'Expand'}
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-2 text-white/80">
                  <button type="button" onClick={() => insertAtSelection('**', '**', 'bold text')} className="px-2 py-1 bg-white/10 border border-white/20 rounded-md hover:bg-white/20">B</button>
                  <button type="button" onClick={() => insertAtSelection('*', '*', 'italic text')} className="px-2 py-1 bg-white/10 border border-white/20 rounded-md hover:bg-white/20 italic">I</button>
                  <button type="button" onClick={() => insertAtSelection('[', '](https://)', 'link text')} className="px-2 py-1 bg-white/10 border border-white/20 rounded-md hover:bg-white/20 flex items-center gap-1">
                    <Link className="w-3 h-3" />
                    Link
                  </button>
                  <button type="button" onClick={() => applyList(false)} className="px-2 py-1 bg-white/10 border border-white/20 rounded-md hover:bg-white/20">• List</button>
                  <button type="button" onClick={() => applyList(true)} className="px-2 py-1 bg-white/10 border border-white/20 rounded-md hover:bg-white/20">1. List</button>
                  <button type="button" onClick={() => insertAtSelection('`', '`', 'code')} className="px-2 py-1 bg-white/10 border border-white/20 rounded-md hover:bg-white/20">Code</button>
                </div>
                <textarea
                  ref={descRef}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  onInput={() => {
                    const el = descRef.current;
                    if (el) {
                      el.style.height = 'auto';
                      el.style.height = `${Math.min(el.scrollHeight, 600)}px`;
                    }
                  }}
                  className={`w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${descExpanded ? 'min-h-[240px]' : ''}`}
                  placeholder="Describe the competition details, rules, and requirements... Use the toolbar for quick formatting."
                  rows={descExpanded ? 10 : 6}
                  required
                />
                {showDescPreview && renderDescPreview(formData.description)}
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2 flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Attachments (PDF, DOCX, images)
                </label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,image/*,text/plain,application/zip,application/x-zip-compressed"
                  onChange={handleAttachmentsChange}
                  className="w-full text-white"
                />
                {(formData.attachmentsFiles || []).length > 0 && (
                  <ul className="mt-2 space-y-1 text-white/80 text-sm">
                    {formData.attachmentsFiles.map((f, idx) => (
                      <li key={`${f.name}-${idx}`} className="flex items-center justify-between bg-white/10 border border-white/20 rounded-lg px-3 py-2">
                        <span className="truncate mr-3">{f.name} <span className="text-white/50">({Math.ceil(f.size/1024)} KB)</span></span>
                        <button type="button" onClick={() => handleRemoveAttachment(idx)} className="text-red-400 hover:text-red-500">Remove</button>
                      </li>
                    ))}
                  </ul>
                )}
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
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Eligible Grade Range *
                </label>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <label className="block text-white/60 text-xs mb-1">Minimum Grade</label>
                    <select
                      value={formData.grade_range.min}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        grade_range: { 
                          ...formData.grade_range, 
                          min: parseInt(e.target.value) 
                        } 
                      })}
                      className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(grade => (
                        <option key={grade} value={grade} className="bg-gray-800 text-white">
                          Grade {grade}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="text-white/60 text-lg font-bold">to</div>
                  <div className="flex-1">
                    <label className="block text-white/60 text-xs mb-1">Maximum Grade</label>
                    <select
                      value={formData.grade_range.max}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        grade_range: { 
                          ...formData.grade_range, 
                          max: parseInt(e.target.value) 
                        } 
                      })}
                      className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(grade => (
                        <option key={grade} value={grade} className="bg-gray-800 text-white">
                          Grade {grade}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-white/50 text-xs mt-2">
                  Only students in grades {formData.grade_range.min}-{formData.grade_range.max} can register for this competition
                </p>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2 flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Registration Fields (for students to fill)
                </label>
                <div className="space-y-3">
                  {(formData.registration_fields || []).map((field, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={field.label}
                        onChange={e => handleFieldChange(idx, 'label', e.target.value)}
                        placeholder="Field label (e.g. Team Name)"
                        className="flex-1 bg-white/10 border border-white/20 rounded-xl p-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="relative w-40">
                        <Listbox value={field.type} onChange={val => handleFieldChange(idx, 'type', val)}>
                          {({ open }) => (
                            <>
                              <Listbox.Button className="w-full bg-white/10 border border-white/20 rounded-xl p-4 h-14 pr-10 text-left text-white focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between cursor-pointer backdrop-blur-xl">
                                <span>{fieldTypes.find(ft => ft.value === field.type)?.label || 'Select type'}</span>
                                <span className="ml-2">
                                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M6 8L10 12L14 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                </span>
                              </Listbox.Button>
                              <Listbox.Options className="absolute mt-2 w-full z-20 bg-white/20 border border-white/20 rounded-xl shadow-lg backdrop-blur-xl text-white">
                                {fieldTypes.map((ft) => (
                                  <Listbox.Option
                                    key={ft.value}
                                    value={ft.value}
                                    className={({ active, selected }) =>
                                      `cursor-pointer select-none px-4 py-2 ${
                                        active ? 'bg-white/30 text-white' : 'text-white/90'
                                      } ${selected ? 'font-semibold' : ''}`
                                    }
                                  >
                                    {ft.label}
                                  </Listbox.Option>
                                ))}
                              </Listbox.Options>
                            </>
                          )}
                        </Listbox>
                      </div>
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
