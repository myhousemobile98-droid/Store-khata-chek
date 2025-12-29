
import React, { useState } from 'react';
import { OwnerVideo } from '../types';

interface OwnerDashboardProps {
  videos: OwnerVideo[];
  onAddVideo: (video: Omit<OwnerVideo, 'id' | 'timestamp'>) => void;
  onDeleteVideo: (id: string) => void;
  youtubeLink?: string;
  onUpdateYoutubeLink: (link: string) => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ 
  videos, 
  onAddVideo, 
  onDeleteVideo,
  youtubeLink,
  onUpdateYoutubeLink
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [ytInput, setYtInput] = useState(youtubeLink || '');

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile || !title) return;

    setIsUploading(true);
    const videoUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(videoFile);
    });

    onAddVideo({ title, videoUrl: videoUrl as string });
    setTitle('');
    setVideoFile(null);
    setIsUploading(false);
  };

  const handleSaveYtLink = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateYoutubeLink(ytInput);
    alert("YouTube channel link updated!");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-3xl text-white shadow-xl shadow-indigo-200">
        <h2 className="text-2xl font-bold mb-2">Welcome, Owner!</h2>
        <p className="text-indigo-100 opacity-90 max-w-md">
          This is your private space. Share updates, memories, or tutorials with your app family.
        </p>
      </div>

      {/* YouTube Management Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center text-rose-600">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
            </svg>
          </div>
          <h3 className="text-lg font-bold text-slate-800">YouTube Channel Link</h3>
        </div>
        <form onSubmit={handleSaveYtLink} className="flex flex-col sm:flex-row gap-4">
          <input 
            type="url" 
            value={ytInput}
            onChange={(e) => setYtInput(e.target.value)}
            placeholder="https://youtube.com/@yourchannel"
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
          />
          <button 
            type="submit"
            className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all text-sm shadow-md"
          >
            Save Link
          </button>
        </form>
        <p className="text-[10px] text-slate-400 mt-2 font-medium">
          Note: This link will add a "Subscribe" button for all users in the app header.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Post a Personal Video</h3>
        <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your video a title..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>
          <div>
            <input 
              type="file" 
              accept="video/*" 
              className="hidden" 
              id="owner-upload"
              onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
            />
            <label 
              htmlFor="owner-upload"
              className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-all text-sm font-bold text-slate-600"
            >
              {videoFile ? 'Video Selected' : 'Select Video'}
            </label>
          </div>
          <button 
            type="submit" 
            disabled={isUploading || !videoFile || !title}
            className="md:col-span-3 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-100"
          >
            {isUploading ? 'Uploading...' : 'Publish to Dashboard'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {videos.map(video => (
          <div key={video.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 group">
            <video 
              src={video.videoUrl} 
              controls 
              className="w-full aspect-video object-cover bg-slate-900"
            />
            <div className="p-4 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-slate-800">{video.title}</h4>
                <p className="text-xs text-slate-400">{new Date(video.timestamp).toLocaleDateString()}</p>
              </div>
              <button 
                onClick={() => onDeleteVideo(video.id)}
                className="p-2 text-red-400 hover:bg-red-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        ))}
        {videos.length === 0 && (
          <div className="md:col-span-2 text-center py-12 text-slate-400">
            No personal videos uploaded yet.
          </div>
        )}
      </div>
    </div>
  );
};
