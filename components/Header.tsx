import React from 'react';
import { AppMode, UserProfile } from '../types';

interface HeaderProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  securityEnabled: boolean;
  onToggleSecurity: () => void;
  profile: UserProfile;
  onOpenProfile: () => void;
  selectionCount: number;
  onBulkDelete: () => void;
  onClearSelection: () => void;
  youtubeLink?: string;
}

export const Header: React.FC<HeaderProps> = ({ 
  mode, 
  onModeChange, 
  securityEnabled, 
  onToggleSecurity,
  profile,
  onOpenProfile,
  selectionCount,
  onBulkDelete,
  onClearSelection,
  youtubeLink
}) => {
  const isProfileIncomplete = !profile.name || !profile.photoUrl;

  const handleYoutubeClick = () => {
    if (youtubeLink) {
      window.open(youtubeLink, '_blank');
    }
  };

  if (selectionCount > 0) {
    return (
      <header className="fixed top-0 left-0 right-0 h-16 bg-indigo-600 text-white shadow-lg z-40 animate-in slide-in-from-top duration-300">
        <div className="max-w-4xl mx-auto h-full px-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onClearSelection}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <span className="text-lg font-bold">{selectionCount} Selected</span>
          </div>
          <button 
            onClick={onBulkDelete}
            className="px-6 py-2 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-colors shadow-sm"
          >
            Delete
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white/90 backdrop-blur-xl border-b border-slate-100 z-40">
      <div className="max-w-4xl mx-auto h-full px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button 
            onClick={onOpenProfile}
            className={`w-10 h-10 rounded-xl overflow-hidden border-2 border-slate-50 bg-slate-50 shadow-sm transition-all shrink-0 relative ${isProfileIncomplete ? 'animate-soft-pulse border-indigo-200' : 'hover:border-indigo-300'}`}
          >
            {profile.photoUrl ? (
              <img src={profile.photoUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-indigo-400">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
              </div>
            )}
            {isProfileIncomplete && (
              <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-indigo-500 rounded-full border-2 border-white" />
            )}
          </button>
          <div className="hidden sm:flex flex-col">
            <h1 className="text-sm font-black bg-gradient-to-r from-slate-900 to-indigo-600 bg-clip-text text-transparent leading-none">
              STORE KHATA CHEK
            </h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-0.5">{profile.name || 'SETUP PROFILE'}</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-slate-100/50 p-1 rounded-[14px] border border-slate-200/50">
          <button 
            onClick={() => onModeChange('USER')}
            className={`px-4 py-1.5 rounded-[10px] text-xs font-bold transition-all ${
              mode === 'USER' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Ledger
          </button>
          <button 
            onClick={() => onModeChange('OWNER')}
            className={`px-4 py-1.5 rounded-[10px] text-xs font-bold transition-all flex items-center gap-1.5 ${
              mode === 'OWNER' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Owner
            <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 00-2 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </button>
        </nav>

        <div className="flex items-center gap-2">
          {youtubeLink && (
            <button 
              onClick={handleYoutubeClick}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-700 transition-all shadow-sm"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
              </svg>
              Subscribe
            </button>
          )}
          <button 
            onClick={onToggleSecurity}
            title={securityEnabled ? "PIN Protected" : "Enable PIN"}
            className={`p-2 rounded-xl transition-all border ${
              securityEnabled 
                ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                : 'bg-white text-slate-400 border-slate-100 hover:text-indigo-600 hover:bg-indigo-50 hover:border-indigo-100'
            }`}
          >
            {securityEnabled ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 00-2 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 00-2 2z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};