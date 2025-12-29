
import React, { useState, useEffect } from 'react';
import { Store, KhataItem, AppMode, OwnerVideo, SecuritySettings, UserProfile } from './types';
import { Header } from './components/Header';
import { StoreCard } from './components/StoreCard';
import { ItemForm } from './components/ItemForm';
import { OwnerDashboard } from './components/OwnerDashboard';
import { getSmartInsight } from './services/geminiService';
import { SecurityOverlay } from './components/SecurityOverlay';
import { ProfileModal } from './components/ProfileModal';
import { AssistantChat } from './components/AssistantChat';
import { MediaViewer } from './components/MediaViewer';

const App: React.FC = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [ownerVideos, setOwnerVideos] = useState<OwnerVideo[]>([]);
  const [mode, setMode] = useState<AppMode>('USER');
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItemData, setEditingItemData] = useState<{ storeId: string; item: KhataItem } | null>(null);
  const [insight, setInsight] = useState<string>('');
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  const [youtubeLink, setYoutubeLink] = useState<string>('');
  
  // Media Viewer State
  const [viewerData, setViewerData] = useState<{ url: string; type: 'image' | 'video' } | null>(null);

  // Selection State
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [selectedStores, setSelectedStores] = useState<Set<string>>(new Set());

  // Security State
  const [security, setSecurity] = useState<SecuritySettings>({ pin: null, isEnabled: false });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showPinSetup, setShowPinSetup] = useState(false);
  
  // Owner Specific Security
  const [isOwnerAuthorized, setIsOwnerAuthorized] = useState(false);
  const [showOwnerPinCheck, setShowOwnerPinCheck] = useState(false);

  // Profile State
  const [profile, setProfile] = useState<UserProfile>({ name: '', photoUrl: null });
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Initialize data from local storage
  useEffect(() => {
    const savedStores = localStorage.getItem('khata_stores');
    if (savedStores) setStores(JSON.parse(savedStores));

    const savedVideos = localStorage.getItem('khata_owner_videos');
    if (savedVideos) setOwnerVideos(JSON.parse(savedVideos));

    const savedProfile = localStorage.getItem('khata_profile');
    if (savedProfile) setProfile(JSON.parse(savedProfile));

    const savedYoutube = localStorage.getItem('khata_youtube_link');
    if (savedYoutube) setYoutubeLink(savedYoutube);

    const savedSecurity = localStorage.getItem('khata_security');
    if (savedSecurity) {
      const parsed = JSON.parse(savedSecurity);
      setSecurity(parsed);
      if (!parsed.isEnabled) setIsAuthenticated(true);
    } else {
      setIsAuthenticated(true);
    }
  }, []);

  // Persistence effects
  useEffect(() => {
    localStorage.setItem('khata_stores', JSON.stringify(stores));
  }, [stores]);

  useEffect(() => {
    localStorage.setItem('khata_owner_videos', JSON.stringify(ownerVideos));
  }, [ownerVideos]);

  useEffect(() => {
    localStorage.setItem('khata_security', JSON.stringify(security));
  }, [security]);

  useEffect(() => {
    localStorage.setItem('khata_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('khata_youtube_link', youtubeLink);
  }, [youtubeLink]);

  const handleAddStore = (name: string): string => {
    const newId = Date.now().toString();
    const newStore: Store = {
      id: newId,
      name,
      items: [],
      total: 0
    };
    setStores(prev => [...prev, newStore]);
    return newId;
  };

  const handleAddItem = (storeId: string, item: Omit<KhataItem, 'id' | 'timestamp'>) => {
    const newItem: KhataItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };

    setStores(prev => prev.map(s => {
      if (s.id === storeId) {
        const updatedItems = [...s.items, newItem];
        return {
          ...s,
          items: updatedItems,
          total: updatedItems.reduce((acc, curr) => acc + curr.price, 0)
        };
      }
      return s;
    }));
    setShowItemForm(false);
  };

  const handleUpdateItem = (storeId: string, itemId: string, updatedFields: Partial<KhataItem>) => {
    setStores(prev => {
      let itemToMove: KhataItem | null = null;
      const nextStores = prev.map(s => {
        const itemIndex = s.items.findIndex(i => i.id === itemId);
        if (itemIndex > -1) {
          if (s.id !== storeId) {
            itemToMove = { ...s.items[itemIndex], ...updatedFields };
            const remaining = s.items.filter(i => i.id !== itemId);
            return { ...s, items: remaining, total: remaining.reduce((a, b) => a + b.price, 0) };
          } else {
            const updated = s.items.map(i => i.id === itemId ? { ...i, ...updatedFields } : i);
            return { ...s, items: updated, total: updated.reduce((a, b) => a + b.price, 0) };
          }
        }
        return s;
      });

      if (itemToMove) {
        return nextStores.map(s => {
          if (s.id === storeId) {
            const updated = [...s.items, itemToMove!];
            return { ...s, items: updated, total: updated.reduce((a, b) => a + b.price, 0) };
          }
          return s;
        });
      }
      return nextStores;
    });
    setEditingItemData(null);
  };

  const handleBulkDelete = () => {
    if (!window.confirm("Warning: Deleted records and their media cannot be recovered. Are you sure?")) return;

    setStores(prev => {
      const filteredStores = prev.filter(s => !selectedStores.has(s.id));
      return filteredStores.map(s => {
        const remainingItems = s.items.filter(item => !selectedItems.has(item.id));
        return {
          ...s,
          items: remainingItems,
          total: remainingItems.reduce((acc, curr) => acc + curr.price, 0)
        };
      });
    });

    setSelectedItems(new Set());
    setSelectedStores(new Set());
  };

  const toggleItemSelection = (itemId: string) => {
    const next = new Set(selectedItems);
    if (next.has(itemId)) next.delete(itemId);
    else next.add(itemId);
    setSelectedItems(next);
  };

  const toggleStoreSelection = (storeId: string) => {
    const next = new Set(selectedStores);
    if (next.has(storeId)) next.delete(storeId);
    else next.add(storeId);
    setSelectedStores(next);
  };

  const clearSelection = () => {
    setSelectedItems(new Set());
    setSelectedStores(new Set());
  };

  const fetchInsight = async () => {
    if (stores.length === 0) return;
    setIsLoadingInsight(true);
    const result = await getSmartInsight(stores, profile.name);
    setInsight(result);
    setIsLoadingInsight(false);
  };

  const handleSetPin = (newPin: string) => {
    setSecurity({ pin: newPin, isEnabled: true });
    setShowPinSetup(false);
    setIsAuthenticated(true);
    if (showOwnerPinCheck) {
      setIsOwnerAuthorized(true);
      setMode('OWNER');
      setShowOwnerPinCheck(false);
    }
  };

  const handleToggleSecurity = () => {
    if (security.isEnabled) {
      setSecurity({ ...security, isEnabled: false });
    } else {
      setShowPinSetup(true);
    }
  };

  const handleModeSwitch = (newMode: AppMode) => {
    if (newMode === 'OWNER' && !isOwnerAuthorized) {
      if (!security.pin) {
        setShowOwnerPinCheck(true);
        setShowPinSetup(true);
      } else {
        setShowOwnerPinCheck(true);
      }
      return;
    }
    if (newMode === 'USER') setIsOwnerAuthorized(false);
    setMode(newMode);
  };

  const grandTotal = stores.reduce((sum, store) => sum + store.total, 0);
  const selectionCount = selectedItems.size + selectedStores.size;

  if (!isAuthenticated && security.isEnabled && security.pin) {
    return (
      <SecurityOverlay 
        type="LOCK" 
        correctPin={security.pin} 
        onSuccess={() => setIsAuthenticated(true)} 
      />
    );
  }

  return (
    <div className="min-h-screen pb-24 selection:bg-indigo-100">
      <style>{`
        @keyframes custom-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
        .animate-soft-pulse { animation: custom-pulse 2s infinite ease-in-out; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
      
      {showPinSetup && (
        <SecurityOverlay 
          type="SET" 
          onSuccess={handleSetPin} 
          onCancel={() => { setShowPinSetup(false); setShowOwnerPinCheck(false); }} 
        />
      )}

      {showOwnerPinCheck && security.pin && (
        <SecurityOverlay 
          type="LOCK"
          correctPin={security.pin}
          onSuccess={() => { setIsOwnerAuthorized(true); setShowOwnerPinCheck(false); setMode('OWNER'); }}
          onCancel={() => setShowOwnerPinCheck(false)}
        />
      )}

      {showProfileModal && (
        <ProfileModal 
          profile={profile}
          onSave={setProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {viewerData && (
        <MediaViewer 
          url={viewerData.url} 
          type={viewerData.type} 
          onClose={() => setViewerData(null)} 
        />
      )}

      <Header 
        mode={mode} 
        onModeChange={handleModeSwitch} 
        securityEnabled={security.isEnabled}
        onToggleSecurity={handleToggleSecurity}
        profile={profile}
        onOpenProfile={() => setShowProfileModal(true)}
        selectionCount={selectionCount}
        onBulkDelete={handleBulkDelete}
        onClearSelection={clearSelection}
        youtubeLink={youtubeLink}
      />

      <main className="max-w-4xl mx-auto px-4 pt-24">
        {mode === 'USER' ? (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 gap-6">
              <div className="flex items-center gap-5">
                <div 
                  onClick={() => setShowProfileModal(true)}
                  className={`w-14 h-14 rounded-[1.25rem] overflow-hidden shadow-sm border-2 border-slate-50 cursor-pointer hover:scale-110 transition-transform ${!profile.photoUrl ? 'bg-indigo-50 animate-soft-pulse' : ''}`}
                >
                  {profile.photoUrl ? (
                    <img src={profile.photoUrl} alt="Me" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-indigo-400">
                      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                    {profile.name ? `Namaste, ${profile.name}` : 'Welcome back'}
                  </h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Smart Digital Ledger</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                <div className="px-6 py-3 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100 flex flex-col justify-center min-w-[140px] shadow-sm">
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Grand Total</span>
                  <span className="text-xl font-black">₹{grandTotal.toLocaleString()}</span>
                </div>
                <button 
                  onClick={fetchInsight}
                  disabled={isLoadingInsight || stores.length === 0}
                  className="flex-1 sm:flex-none px-6 py-3 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-100 transition-all font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 border border-indigo-100"
                >
                  {isLoadingInsight ? '...' : '✨ Insight'}
                </button>
                <button 
                  onClick={() => setShowItemForm(true)}
                  className="flex-1 sm:flex-none px-8 py-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-200"
                >
                  + Record
                </button>
              </div>
            </div>

            {insight && (
              <div className="bg-indigo-600 border border-indigo-400 p-6 rounded-[2rem] text-white text-sm animate-in slide-in-from-top-4 duration-500 shadow-xl shadow-indigo-100 relative overflow-hidden">
                <div className="flex gap-4">
                  <span className="text-3xl">💡</span>
                  <div className="space-y-1">
                    <p className="font-black opacity-60 uppercase tracking-widest text-[10px]">Financial Assistant</p>
                    <p className="leading-relaxed font-bold text-base">{insight}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {stores.map(store => (
                <StoreCard 
                  key={store.id} 
                  store={store} 
                  selectedItems={selectedItems}
                  isStoreSelected={selectedStores.has(store.id)}
                  onToggleItem={toggleItemSelection}
                  onToggleStore={toggleStoreSelection}
                  onEditItem={(item) => setEditingItemData({ storeId: store.id, item })}
                  onViewMedia={(url, type) => setViewerData({ url, type })}
                />
              ))}
            </div>
            {stores.length === 0 && (
              <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl mx-auto flex items-center justify-center mb-4">
                   <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <h3 className="text-xl font-black text-slate-700 tracking-tight">No shops recorded</h3>
                <p className="text-slate-400 text-sm font-medium mt-1">Tap "+ Record" to create your first entry.</p>
              </div>
            )}
          </div>
        ) : (
          <OwnerDashboard 
            videos={ownerVideos} 
            onAddVideo={(v) => setOwnerVideos(prev => [{...v, id: Date.now().toString(), timestamp: Date.now()}, ...prev])}
            onDeleteVideo={(id) => setOwnerVideos(prev => prev.filter(v => v.id !== id))}
            youtubeLink={youtubeLink}
            onUpdateYoutubeLink={setYoutubeLink}
          />
        )}
      </main>

      {(showItemForm || editingItemData) && (
        <ItemForm 
          stores={stores}
          onClose={() => { setShowItemForm(false); setEditingItemData(null); }}
          onAddStore={handleAddStore}
          onAddItem={handleAddItem}
          onUpdateItem={handleUpdateItem}
          initialItemData={editingItemData}
        />
      )}
      <AssistantChat />
      
      {mode === 'USER' && (
        <div className="fixed bottom-8 right-8 md:hidden">
          <button 
            onClick={() => setShowItemForm(true)}
            className="w-16 h-16 bg-slate-900 text-white rounded-[1.5rem] shadow-2xl flex items-center justify-center text-3xl hover:scale-110 transition-transform active:scale-95 z-50"
          >
            +
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
