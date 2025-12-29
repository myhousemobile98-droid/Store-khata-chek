
import React, { useState, useRef, useEffect } from 'react';
import { Store, KhataItem } from '../types';

interface ItemFormProps {
  stores: Store[];
  onClose: () => void;
  onAddStore: (name: string) => string;
  onAddItem: (storeId: string, item: Omit<KhataItem, 'id' | 'timestamp'>) => void;
  onUpdateItem: (storeId: string, itemId: string, updatedFields: Partial<KhataItem>) => void;
  initialItemData?: { storeId: string; item: KhataItem } | null;
}

export const ItemForm: React.FC<ItemFormProps> = ({ 
  stores, 
  onClose, 
  onAddStore, 
  onAddItem, 
  onUpdateItem,
  initialItemData 
}) => {
  const isEditing = !!initialItemData;
  const [selectedStoreId, setSelectedStoreId] = useState(initialItemData?.storeId || stores[0]?.id || '');
  const [itemName, setItemName] = useState(initialItemData?.item.name || '');
  const [itemPrice, setItemPrice] = useState(initialItemData?.item.price.toString() || '');
  
  // Media State
  const [attachmentUrl, setAttachmentUrl] = useState(initialItemData?.item.attachmentUrl || '');
  const [attachmentType, setAttachmentType] = useState<'image' | 'video' | undefined>(initialItemData?.item.attachmentType);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const [isNewStore, setIsNewStore] = useState(!isEditing && stores.length === 0);
  const [newStoreName, setNewStoreName] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: true 
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setIsCameraActive(true);
    } catch (err) {
      alert("Permission denied or camera not found.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        setAttachmentUrl(canvas.toDataURL('image/jpeg', 0.8));
        setAttachmentType('image');
        stopCamera();
      }
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    const recorder = new MediaRecorder(streamRef.current);
    mediaRecorderRef.current = recorder;
    
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/mp4' });
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachmentUrl(reader.result as string);
        setAttachmentType('video');
      };
      reader.readAsDataURL(blob);
    };

    recorder.start();
    setIsRecording(true);
    setRecordingTime(0);
    timerRef.current = window.setInterval(() => {
      setRecordingTime(prev => {
        if (prev >= 60) {
          stopRecording();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
      stopCamera();
    }
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const type = file.type.startsWith('image/') ? 'image' : 'video';
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachmentUrl(reader.result as string);
        setAttachmentType(type);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName || !itemPrice) return;
    
    let storeId = selectedStoreId;
    if (isNewStore) {
      if (!newStoreName.trim()) return;
      storeId = onAddStore(newStoreName.trim());
    }

    if (!storeId && !isNewStore) return;

    const payload = {
      name: itemName,
      price: parseFloat(itemPrice),
      attachmentUrl,
      attachmentType
    };

    if (isEditing && initialItemData) {
      onUpdateItem(storeId, initialItemData.item.id, payload);
    } else {
      onAddItem(storeId, payload);
    }
    onClose();
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[70] p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-800">{isEditing ? 'Edit Record' : 'Add New Record'}</h2>
          <button onClick={() => { stopCamera(); onClose(); }} className="text-slate-400 hover:text-slate-600 p-2 bg-white rounded-full shadow-sm transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
          {!isEditing && (
            <div className="flex gap-4 p-1 bg-slate-100/50 rounded-2xl mb-2">
              <button 
                type="button"
                onClick={() => setIsNewStore(false)}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${!isNewStore ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                disabled={stores.length === 0}
              >
                Existing Shop
              </button>
              <button 
                type="button"
                onClick={() => setIsNewStore(true)}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${isNewStore ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
              >
                New Shop
              </button>
            </div>
          )}

          {isNewStore ? (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Shop Name</label>
              <input 
                autoFocus
                type="text" 
                value={newStoreName}
                onChange={(e) => setNewStoreName(e.target.value)}
                placeholder="e.g. Daily Groceries"
                className="w-full px-5 py-3 rounded-2xl border-2 border-slate-50 focus:outline-none focus:border-indigo-500 bg-slate-50 transition-all font-medium"
              />
            </div>
          ) : (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Select Shop</label>
              <select 
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(e.target.value)}
                className="w-full px-5 py-3 rounded-2xl border-2 border-slate-50 focus:outline-none focus:border-indigo-500 bg-slate-50 transition-all font-medium appearance-none"
              >
                {stores.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Item Name</label>
              <input 
                type="text" 
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Milk, Bread..."
                className="w-full px-5 py-3 rounded-2xl border-2 border-slate-50 focus:outline-none focus:border-indigo-500 bg-slate-50 transition-all font-medium"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Price (₹)</label>
              <input 
                type="number" 
                value={itemPrice}
                onChange={(e) => setItemPrice(e.target.value)}
                placeholder="0.00"
                className="w-full px-5 py-3 rounded-2xl border-2 border-slate-50 focus:outline-none focus:border-indigo-500 bg-slate-50 transition-all font-black text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Media Attachment</label>
            
            {isCameraActive ? (
              <div className="relative rounded-[2rem] overflow-hidden bg-black aspect-video border-4 border-indigo-100">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-6">
                  {!isRecording ? (
                    <>
                      <button type="button" onClick={capturePhoto} className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-all">
                        <div className="w-10 h-10 border-2 border-slate-800 rounded-full" />
                      </button>
                      <button type="button" onClick={startRecording} className="w-14 h-14 bg-rose-500 rounded-full flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-all border-4 border-white">
                        <div className="w-4 h-4 bg-white rounded-sm" />
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={stopRecording} className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl animate-pulse">
                      <div className="w-6 h-6 bg-rose-600 rounded-full" />
                    </button>
                  )}
                </div>
                {isRecording && (
                  <div className="absolute top-4 right-4 bg-rose-600 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                    REC 00:{recordingTime.toString().padStart(2, '0')}
                  </div>
                )}
                <button type="button" onClick={stopCamera} className="absolute top-4 left-4 bg-black/40 text-white p-2 rounded-full hover:bg-black/60">
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ) : attachmentUrl ? (
              <div className="relative rounded-[2rem] overflow-hidden border-2 border-indigo-100 bg-slate-50 group aspect-video">
                {attachmentType === 'image' ? (
                  <img src={attachmentUrl} className="w-full h-full object-cover" />
                ) : (
                  <video src={attachmentUrl} className="w-full h-full object-cover" />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button type="button" onClick={() => { setAttachmentUrl(''); setAttachmentType(undefined); }} className="bg-white text-rose-600 p-3 rounded-full hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
                <div className="absolute top-2 right-2 bg-indigo-600 text-white text-[10px] font-black uppercase px-2 py-1 rounded-md">
                  {attachmentType} attached
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                <button type="button" onClick={startCamera} className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 transition-all gap-2 group">
                  <svg className="w-6 h-6 text-slate-400 group-hover:text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  <span className="text-[10px] font-bold text-slate-500">Camera</span>
                </button>
                <button type="button" onClick={startCamera} className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 hover:bg-rose-50 hover:border-rose-200 transition-all gap-2 group">
                  <svg className="w-6 h-6 text-slate-400 group-hover:text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  <span className="text-[10px] font-bold text-slate-500">Record</span>
                </button>
                <label className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 hover:bg-emerald-50 hover:border-emerald-200 transition-all gap-2 group cursor-pointer">
                  <input type="file" accept="image/*,video/*" onChange={handleGalleryUpload} className="hidden" />
                  <svg className="w-6 h-6 text-slate-400 group-hover:text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <span className="text-[10px] font-bold text-slate-500">Gallery</span>
                </label>
              </div>
            )}
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200 mt-2"
          >
            {isEditing ? 'Update Record' : 'Save Record'}
          </button>
        </form>
      </div>
    </div>
  );
};
