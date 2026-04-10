import { useState, useEffect } from 'react';

export default function FontSizeControl() {
  const [size, setSize] = useState(() => {
    return parseInt(localStorage.getItem('golazo-fontsize') || '15');
  });

  useEffect(() => {
    document.documentElement.style.fontSize = `${size}px`;
    localStorage.setItem('golazo-fontsize', String(size));
  }, [size]);

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setSize((s) => Math.max(12, s - 1))}
        className="w-7 h-7 rounded bg-white/5 hover:bg-white/10 text-text-secondary text-sm flex items-center justify-center"
      >
        A-
      </button>
      <span className="text-xs text-text-secondary w-8 text-center">{size}</span>
      <button
        onClick={() => setSize((s) => Math.min(20, s + 1))}
        className="w-7 h-7 rounded bg-white/5 hover:bg-white/10 text-text-secondary text-sm flex items-center justify-center"
      >
        A+
      </button>
    </div>
  );
}
