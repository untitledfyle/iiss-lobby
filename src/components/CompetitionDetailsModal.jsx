import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button'; // Reverted to original path
import { X, Users, Calendar, ExternalLink, Trophy } from 'lucide-react';

const CompetitionDetailsModal = ({ competition, onClose }) => {
  const registrations = competition?.registrations || [];
  const registrationFields = competition?.registration_fields || [];

  if (!competition) return null;

  const renderDescription = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const inline = (str) => {
      const parts = [];
      // [text](url)
      const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
      let lastIndex = 0;
      let m;
      while ((m = linkPattern.exec(str)) !== null) {
        if (m.index > lastIndex) parts.push(str.slice(lastIndex, m.index));
        parts.push(
          <a key={`m${m.index}`} href={m[2]} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{m[1]}</a>
        );
        lastIndex = m.index + m[0].length;
      }
      const remaining = str.slice(lastIndex);
      const codeSplit = remaining.split(/(`[^`]+`)/g);
      codeSplit.forEach((seg, i) => {
        if (/^`[^`]+`$/.test(seg)) {
          parts.push(<code key={`c${i}`} className="bg-white/10 border border-white/20 px-1 py-0.5 rounded text-white/90">{seg.slice(1, -1)}</code>);
        } else {
          const boldSplit = seg.split(/(\*\*[^*]+\*\*)/g);
          boldSplit.forEach((bseg, j) => {
            if (/^\*\*[^*]+\*\*$/.test(bseg)) {
              parts.push(<strong key={`b${i}-${j}`}>{bseg.slice(2, -2)}</strong>);
            } else {
              const italicSplit = bseg.split(/(\*[^*]+\*)/g);
              italicSplit.forEach((iseg, k) => {
                if (/^\*[^*]+\*$/.test(iseg)) {
                  parts.push(<em key={`i${i}-${j}-${k}`}>{iseg.slice(1, -1)}</em>);
                } else {
                  iseg.split(urlRegex).forEach((p, idx) => {
                    if (/^https?:\/\//.test(p)) {
                      parts.push(<a key={`u${i}-${j}-${k}-${idx}`} href={p} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{p}</a>);
                    } else if (p) {
                      parts.push(<React.Fragment key={`t${i}-${j}-${k}-${idx}`}>{p}</React.Fragment>);
                    }
                  });
                }
              });
            }
          });
        }
      });
      return parts;
    };
    const lines = String(text).split(/\n+/);
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
          i++;
        }
        blocks.push(
          <ul key={`ul${i}`} className="list-disc ml-6 mb-3">
            {items.map((it, idx) => (<li key={idx}>{inline(it)}</li>))}
          </ul>
        );
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
          i++;
        }
        blocks.push(
          <ol key={`ol${i}`} className="list-decimal ml-6 mb-3">
            {items.map((it, idx) => (<li key={idx}>{inline(it)}</li>))}
          </ol>
        );
        continue;
      }
      blocks.push(<p key={`p${i}`} className="mb-3 leading-relaxed break-words">{inline(line)}</p>);
      i++;
    }
    return blocks;
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2 }}
          className="bg-gray-800 rounded-3xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col glass-effect border border-white/20"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-white/20 flex items-center justify-between">
            <h2 className="text-3xl font-bold text-white gradient-text">
              <Trophy className="inline-block w-8 h-8 mr-2 text-blue-300" />
              {competition.title}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white/70 hover:text-white"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>

          {/* Content */}
          <div className="p-6 flex-grow overflow-y-auto custom-scrollbar">
            <div className="text-white/80 mb-6 leading-relaxed">
              {renderDescription(competition.description)}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Competition Info */}
              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Competition Details</h3>
                <div className="space-y-3">
                  <div className="flex items-center text-white/70">
                    <Trophy className="w-5 h-5 mr-2 text-blue-400" />
                    <span className="font-semibold">Type:</span> {competition.category}
                  </div>
                  <div className="flex items-center text-white/70">
                    <Calendar className="w-5 h-5 mr-2 text-purple-400" />
                    <span className="font-semibold">Deadline:</span>{' '}
                    {new Date(competition.deadline).toLocaleDateString()}
                  </div>
                  {competition.form_link && (
                    <a
                      href={competition.form_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-blue-400 hover:underline"
                    >
                      <ExternalLink className="w-5 h-5 mr-2" />
                      View Registration Form
                    </a>
                  )}
                  {Array.isArray(competition.attachments) && competition.attachments.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-white font-semibold mb-2">Attachments</h4>
                      <ul className="space-y-2">
                        {competition.attachments.map((att, idx) => (
                          <li key={idx} className="flex items-center justify-between bg-white/10 border border-white/20 rounded-lg px-3 py-2">
                            <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:underline truncate mr-3">
                              {att.name || `Attachment ${idx + 1}`}
                            </a>
                            {att.size ? (
                              <span className="text-white/60 text-xs">{Math.ceil(att.size/1024)} KB</span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Registered Students */}
              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                  <Users className="w-5 h-5 mr-2 text-green-400" /> Registered Students ({registrations.length})
                </h3>
                {registrations.length === 0 ? (
                  <p className="text-white/60">No students registered yet.</p>
                ) : registrationFields.length === 0 ? (
                  <ul className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                    {registrations.map((reg, index) => (
                      <li key={reg.user_id || index} className="flex items-center justify-between text-white/80">
                        <span>{reg.user_name}</span>
                        <span className="text-sm text-white/60">{reg.user_email}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="overflow-x-auto max-w-full">
                    <table className="glass-effect min-w-full text-white/90 text-sm rounded-2xl border border-white/20 shadow-xl backdrop-blur-xl">
                      <thead className="sticky top-0 z-10 bg-white/10 backdrop-blur-xl">
                        <tr>
                          <th className="px-4 py-3 border-b border-white/20 text-left font-semibold">Name</th>
                          <th className="px-4 py-3 border-b border-white/20 text-left font-semibold">Email</th>
                          {registrationFields.map((field, idx) => (
                            <th key={idx} className="px-4 py-3 border-b border-white/20 text-left font-semibold">{field.label}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {registrations.map((reg, idx) => (
                          <tr key={reg.user_id || idx} className={idx % 2 === 0 ? 'bg-white/10' : 'bg-white/5 hover:bg-white/20'}>
                            <td className="px-4 py-2 border-b border-white/10 font-medium">{reg.user_name || reg.user_email}</td>
                            <td className="px-4 py-2 border-b border-white/10">{reg.user_email}</td>
                            {registrationFields.map((field, fidx) => (
                              <td key={fidx} className="px-4 py-2 border-b border-white/10">{reg.details?.[field.label] || <span className='text-white/40'>-</span>}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-3">Competition Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-white/70">Total Registrations</span>
                    <span className="text-white font-semibold">{registrations.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Created</span>
                    <span className="text-white font-semibold">
                      {new Date(competition.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70">Status</span>
                    <span className={`font-semibold ${
                      new Date(competition.deadline) > new Date()
                        ? 'text-green-400'
                        : 'text-red-400'
                    }`}>
                      {new Date(competition.deadline) > new Date() ? 'Active' : 'Expired'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CompetitionDetailsModal;