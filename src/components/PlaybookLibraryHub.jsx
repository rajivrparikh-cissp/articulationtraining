import React, { useState } from 'react';
import { Award, Library } from 'lucide-react';
import ExecutivePlaybook from './ExecutivePlaybook';
import ReferenceLibrary from './ReferenceLibrary';

export default function PlaybookLibraryHub({
  onLaunchDay,
  onOpenWarmup,
  highContrast = false,
  fontScale = 1.0
}) {
  const [subTab, setSubTab] = useState('library');

  return (
    <div className="space-y-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div
          className={`p-3 rounded-2xl border ${
            highContrast ? 'bg-black border-white' : 'bg-slate-900/90 border-slate-800'
          }`}
        >
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2 mb-2">
            Reference Guides, PDFs &amp; 29 Articulation Drills
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSubTab('library')}
              className={`min-h-[46px] px-4 rounded-xl text-xs font-extrabold flex items-center gap-2 border-2 transition-all cursor-pointer ${
                subTab === 'library'
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                  : 'bg-slate-950/80 text-slate-200 border-slate-800 hover:border-slate-600'
              }`}
            >
              <Library className={`w-4 h-4 ${subTab === 'library' ? 'text-slate-950' : 'text-amber-400'}`} />
              <span>Reference Books &amp; 29 Twisters</span>
            </button>

            <button
              onClick={() => setSubTab('playbook')}
              className={`min-h-[46px] px-4 rounded-xl text-xs font-extrabold flex items-center gap-2 border-2 transition-all cursor-pointer ${
                subTab === 'playbook'
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                  : 'bg-slate-950/80 text-slate-200 border-slate-800 hover:border-slate-600'
              }`}
            >
              <Award className={`w-4 h-4 ${subTab === 'playbook' ? 'text-slate-950' : 'text-amber-400'}`} />
              <span>Executive Playbook &amp; Frameworks</span>
            </button>
          </div>
        </div>
      </div>

      {subTab === 'library' ? (
        <ReferenceLibrary highContrast={highContrast} fontScale={fontScale} />
      ) : (
        <ExecutivePlaybook onLaunchDay={onLaunchDay} onOpenWarmup={onOpenWarmup} />
      )}
    </div>
  );
}
