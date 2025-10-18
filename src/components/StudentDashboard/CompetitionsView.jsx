import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, CheckCircle, Calendar, Users, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CompetitionsView = ({ competitions, user, onRegister, onDelete }) => {
  const canManage = user?.role === 'student-council' || user?.role === 'admin';
  const categoryColors = {
    academic: 'from-blue-400 to-blue-600',
    sports: 'from-green-400 to-green-600',
    arts: 'from-purple-400 to-purple-600',
    technology: 'from-orange-400 to-orange-600'
  };

  const [selected, setSelected] = useState(null);

  const renderDescription = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const inline = (str) => {
      const parts = [];
      const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
      let lastIndex = 0; let m;
      while ((m = linkPattern.exec(str)) !== null) {
        if (m.index > lastIndex) parts.push(str.slice(lastIndex, m.index));
        parts.push(<a key={`m${m.index}`} href={m[2]} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{m[1]}</a>);
        lastIndex = m.index + m[0].length;
      }
      const remaining = str.slice(lastIndex);
      const codeSplit = remaining.split(/(`[^`]+`)/g);
      codeSplit.forEach((seg, i) => {
        if (/^`[^`]+`$/.test(seg)) parts.push(<code key={`c${i}`} className="bg-white/10 border border-white/20 px-1 py-0.5 rounded">{seg.slice(1, -1)}</code>);
        else {
          const boldSplit = seg.split(/(\*\*[^*]+\*\*)/g);
          boldSplit.forEach((bseg, j) => {
            if (/^\*\*[^*]+\*\*$/.test(bseg)) parts.push(<strong key={`b${i}-${j}`}>{bseg.slice(2, -2)}</strong>);
            else {
              const italicSplit = bseg.split(/(\*[^*]+\*)/g);
              italicSplit.forEach((iseg, k) => {
                if (/^\*[^*]+\*$/.test(iseg)) parts.push(<em key={`i${i}-${j}-${k}`}>{iseg.slice(1, -1)}</em>);
                else {
                  iseg.split(urlRegex).forEach((p, idx) => {
                    if (/^https?:\/\//.test(p)) parts.push(<a key={`u${i}-${j}-${k}-${idx}`} href={p} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline break-all hover:text-blue-200">{p}</a>);
                    else if (p) parts.push(<React.Fragment key={`t${i}-${j}-${k}-${idx}`}>{p}</React.Fragment>);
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
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s+/, '')); i++; }
        blocks.push(<ul key={`ul${i}`} className="list-disc ml-6 mb-2">{items.map((it, idx) => (<li key={idx}>{inline(it)}</li>))}</ul>);
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+\.\s+/, '')); i++; }
        blocks.push(<ol key={`ol${i}`} className="list-decimal ml-6 mb-2">{items.map((it, idx) => (<li key={idx}>{inline(it)}</li>))}</ol>);
        continue;
      }
      blocks.push(<p key={`p${i}`} className="mb-2 break-words">{inline(line)}</p>);
      i++;
    }
    return blocks;
  };

  if (competitions.length === 0) {
  return (
      <div className="col-span-full text-center py-12">
        <Trophy className="w-16 h-16 text-white/30 mx-auto mb-4" />
        <p className="text-white/60 text-lg">No competitions available</p>
        <p className="text-white/40">Check back later for new competitions!</p>
      </div>
    );
  }

  return (
    <>
    <div className="columns-2 gap-x-6">
      {[...competitions].sort((a,b)=>{
        const now = new Date();
        const aActive = new Date(a.deadline) > now;
        const bActive = new Date(b.deadline) > now;
        if (aActive !== bActive) return aActive ? -1 : 1;
        return new Date(b.created_at) - new Date(a.created_at);
      }).map((comp) => {
        const isRegistered = comp.registrations?.some(reg => reg.user_id === user.id);
        const isExpired = new Date(comp.deadline) < new Date();
        const regCount = comp.registrations?.length || 0;

        return (
          <motion.div
            key={comp.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            className="glass-effect rounded-2xl p-6 card-hover bg-white/20 backdrop-blur-xl text-white shadow border border-white/20 cursor-pointer inline-block align-top break-inside-avoid mb-6 w-full"
            onClick={() => setSelected(comp)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 bg-gradient-to-r ${categoryColors[comp.category] || categoryColors.academic} rounded-xl flex items-center justify-center`}>
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white drop-shadow">{comp.title}</h3>
                  <span className="inline-block bg-white/10 text-white/80 px-2 py-1 rounded-full text-xs capitalize drop-shadow">
                    {comp.category}
                  </span>
                </div>
              </div>
              {isRegistered && (
                <div className="flex items-center space-x-1 text-green-400 drop-shadow">
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Registered</span>
                </div>
              )}
            </div>
            <div className="text-white/80 mb-4 line-clamp-3 [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical] overflow-hidden drop-shadow">
              {renderDescription(comp.description)}
            </div>
            <div className="flex items-center space-x-4 text-white/60 text-sm mb-6 drop-shadow">
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>Due: {new Date(comp.deadline).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{regCount} registered</span>
              </div>
            </div>
            {Array.isArray(comp.attachments) && comp.attachments.length > 0 && (
              <div className="mb-4">
                <p className="text-white/70 text-sm mb-2 drop-shadow">Attachments</p>
                <ul className="space-y-2">
                  {comp.attachments.map((att, idx) => (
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
            <div className="flex space-x-3">
              <Button
                onClick={(e) => { e.stopPropagation(); onRegister(comp); }}
                disabled={isExpired}
                className={`flex-1 font-semibold py-2 rounded-xl transition-all ${
                  isRegistered
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : isExpired
                    ? 'bg-gray-400 cursor-not-allowed text-white'
                    : 'bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white'
                }`}
              >
                {isRegistered ? 'Registered ✓' : isExpired ? 'Expired' : 'Register Now'}
              </Button>
              {canManage && typeof onDelete === 'function' && (
                <Button
                  onClick={(e) => { e.stopPropagation(); onDelete(comp); }}
                  variant="destructive"
                  className="bg-red-500 hover:bg-red-600 text-white"
                >
                  Delete
                </Button>
              )}
            </div>
            {isExpired && (
              <p className="text-red-400 text-sm mt-2 text-center drop-shadow">
                Registration deadline has passed
              </p>
            )}
          </motion.div>
        );
      })}
    </div>

    {/* Expanded overlay modal */}
    <AnimatePresence>
      {selected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="bg-gray-900 text-white rounded-3xl w-full max-w-3xl max-h-[85vh] overflow-y-auto glass-effect border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-white/15">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 bg-gradient-to-r ${categoryColors[selected?.category] || categoryColors.academic} rounded-xl flex items-center justify-center`}>
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold drop-shadow">{selected?.title}</h3>
                  <div className="text-white/60 text-xs capitalize">{selected?.category}</div>
                </div>
              </div>
              <button className="text-white/70 hover:text-white" onClick={() => setSelected(null)} aria-label="Close">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <p className="text-white/80 leading-relaxed">{selected?.description}</p>
              <div className="flex items-center gap-4 text-white/70 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Due: {new Date(selected?.deadline).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{selected?.registrations?.length || 0} registered</span>
                </div>
              </div>

              {Array.isArray(selected?.attachments) && selected.attachments.length > 0 && (
                <div>
                  <p className="text-white/70 text-sm mb-2 drop-shadow">Attachments</p>
                  <ul className="space-y-2">
                    {selected.attachments.map((att, idx) => (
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

              <div className="flex gap-3 pt-2">
                <Button
                  onClick={() => { onRegister(selected); }}
                  className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-semibold"
                  disabled={new Date(selected?.deadline) < new Date()}
                >
                  Register Now
                </Button>
                {canManage && typeof onDelete === 'function' && (
                  <Button
                    onClick={() => { onDelete(selected); setSelected(null); }}
                    variant="destructive"
                    className="bg-red-500 hover:bg-red-600 text-white"
                  >
                    Delete
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
};

export default CompetitionsView;