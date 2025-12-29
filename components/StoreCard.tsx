
import React, { useState, useRef } from 'react';
import { Store, KhataItem } from '../types';

interface StoreCardProps {
  store: Store;
  selectedItems: Set<string>;
  isStoreSelected: boolean;
  onToggleItem: (itemId: string) => void;
  onToggleStore: (storeId: string) => void;
  onEditItem: (item: KhataItem) => void;
  onViewMedia: (url: string, type: 'image' | 'video') => void;
}

export const StoreCard: React.FC<StoreCardProps> = ({ 
  store, 
  selectedItems, 
  isStoreSelected, 
  onToggleItem, 
  onToggleStore,
  onEditItem,
  onViewMedia
}) => {
  const [expanded, setExpanded] = useState(false);
  const pressTimer = useRef<number | null>(null);
  const isLongPress = useRef(false);

  const startPress = (callback: () => void) => {
    isLongPress.current = false;
    pressTimer.current = window.setTimeout(() => {
      isLongPress.current = true;
      callback();
    }, 500);
  };

  const cancelPress = () => {
    if (pressTimer.current) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const handleItemClick = (itemId: string) => {
    if (isLongPress.current) return;
    if (selectedItems.size > 0 || isStoreSelected) {
      onToggleItem(itemId);
    }
  };

  const handleStoreClick = () => {
    if (isLongPress.current) return;
    if (selectedItems.size > 0 || isStoreSelected) {
      onToggleStore(store.id);
    }
  };

  return (
    <div 
      onMouseDown={() => startPress(() => onToggleStore(store.id))}
      onMouseUp={cancelPress}
      onMouseLeave={cancelPress}
      onTouchStart={() => startPress(() => onToggleStore(store.id))}
      onTouchEnd={cancelPress}
      onClick={handleStoreClick}
      className={`bg-white rounded-[2.5rem] shadow-sm border overflow-hidden flex flex-col hover:shadow-md transition-all select-none group ${
        isStoreSelected ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/30' : 'border-slate-100'
      }`}
    >
      <div className="p-6 flex justify-between items-center border-b border-slate-50 relative bg-slate-50/30">
        <div className="flex items-center gap-4">
          <div className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${
            isStoreSelected ? 'bg-indigo-600 border-indigo-600 scale-110 shadow-lg' : 'border-slate-200 bg-white group-hover:border-slate-300'
          }`}>
            {isStoreSelected && (
              <svg className="w-5 h-5 text-white animate-in zoom-in duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight">{store.name}</h3>
            <p className="text-[10px] font-black text-slate-400 mt-0.5 uppercase tracking-widest">Total: ₹{store.total.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className={`transition-all duration-300 ${expanded ? 'max-h-[800px]' : 'max-h-64'} overflow-y-auto custom-scrollbar`}>
        <ul className="divide-y divide-slate-50">
          {store.items.map((item) => {
            const isSelected = selectedItems.has(item.id);
            return (
              <li 
                key={item.id} 
                onMouseDown={(e) => { e.stopPropagation(); startPress(() => onToggleItem(item.id)); }}
                onMouseUp={cancelPress}
                onMouseLeave={cancelPress}
                onTouchStart={(e) => { e.stopPropagation(); startPress(() => onToggleItem(item.id)); }}
                onTouchEnd={cancelPress}
                onClick={(e) => { e.stopPropagation(); handleItemClick(item.id); }}
                className={`p-5 flex flex-col gap-2 transition-colors cursor-pointer group/item ${
                  isSelected ? 'bg-indigo-50/50' : 'hover:bg-slate-50/50'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                      isSelected ? 'bg-indigo-500 border-indigo-500' : 'border-slate-200 group-hover/item:border-indigo-300'
                    }`}>
                      {isSelected && (
                        <svg className="w-4 h-4 text-white animate-in zoom-in duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    
                    {/* Media Thumbnail */}
                    {item.attachmentUrl && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onViewMedia(item.attachmentUrl!, item.attachmentType!); }}
                        className="w-12 h-12 rounded-xl bg-slate-200 overflow-hidden shrink-0 border-2 border-white shadow-sm hover:scale-110 transition-transform relative group/thumb"
                      >
                        {item.attachmentType === 'image' ? (
                          <img src={item.attachmentUrl} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-slate-800">
                             <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.333-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-indigo-600/20 opacity-0 group-hover/thumb:opacity-100 transition-opacity" />
                      </button>
                    )}

                    <div className="flex-1">
                      <p className={`font-bold transition-all ${isSelected ? 'text-indigo-900' : 'text-slate-800'}`}>
                        {item.name}
                      </p>
                      <p className="text-xs font-black text-slate-500 mt-0.5">₹{item.price.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={(e) => { e.stopPropagation(); onEditItem(item); }}
                    className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-2xl transition-all shadow-sm bg-slate-50/50"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </button>
                </div>
              </li>
            );
          })}
          {store.items.length === 0 && (
            <p className="p-12 text-center text-slate-300 font-bold uppercase tracking-widest text-[10px]">No records found</p>
          )}
        </ul>
      </div>
      
      {store.items.length > 3 && (
        <button 
          onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
          className="w-full py-3 text-[9px] font-black text-slate-400 hover:text-slate-600 bg-slate-50/50 border-t border-slate-50 transition-colors uppercase tracking-[0.3em]"
        >
          {expanded ? 'COLLECT LIST' : 'EXPAND LIST'}
        </button>
      )}
    </div>
  );
};
