import React, { useState, useEffect } from 'react';

interface SecurityOverlayProps {
  type: 'LOCK' | 'SET';
  onSuccess: (pin?: string) => void;
  onCancel?: () => void;
  correctPin?: string;
}

export const SecurityOverlay: React.FC<SecurityOverlayProps> = ({ type, onSuccess, onCancel, correctPin }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 4) {
        if (type === 'LOCK') {
          if (newPin === correctPin) {
            onSuccess();
          } else {
            setError(true);
            setTimeout(() => {
              setPin('');
              setError(false);
            }, 600);
          }
        } else {
          // Setting new PIN
          onSuccess(newPin);
        }
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xs text-center space-y-8">
        <div className="space-y-2">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 00-2 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white">
            {type === 'LOCK' ? 'Enter PIN' : 'Set New 4-Digit PIN'}
          </h2>
          <p className="text-slate-400 text-sm">
            {type === 'LOCK' ? 'Unlock Store Khata Chek to continue' : 'Your data will be protected on this device'}
          </p>
        </div>

        <div className={`flex justify-center gap-4 transition-transform ${error ? 'animate-bounce text-red-500' : ''}`}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 border-indigo-500/50 ${
                pin.length > i ? 'bg-indigo-500' : 'bg-transparent'
              } transition-all duration-200`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 w-full">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyPress(num)}
              className="h-16 rounded-2xl bg-slate-800 text-white text-2xl font-semibold hover:bg-slate-700 active:bg-indigo-600 transition-colors"
            >
              {num}
            </button>
          ))}
          <button
            onClick={onCancel}
            className="h-16 rounded-2xl flex items-center justify-center text-slate-400 hover:text-white"
          >
            {onCancel ? 'Cancel' : ''}
          </button>
          <button
            onClick={() => handleKeyPress('0')}
            className="h-16 rounded-2xl bg-slate-800 text-white text-2xl font-semibold hover:bg-slate-700 active:bg-indigo-600 transition-colors"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="h-16 rounded-2xl flex items-center justify-center text-slate-400 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414A2 2 0 0010.828 19h10.172a2 2 0 002-2V7a2 2 0 00-2-2H10.828a2 2 0 00-1.414.586L3 12z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};