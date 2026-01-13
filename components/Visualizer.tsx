import React from 'react';

interface VisualizerProps {
  isPlaying: boolean;
}

export const Visualizer: React.FC<VisualizerProps> = ({ isPlaying }) => {
  return (
    <div className="flex items-center justify-center space-x-1 h-8">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className={`w-1.5 bg-gradient-to-t from-purple-500 to-pink-500 rounded-full transition-all duration-150 ease-in-out ${
            isPlaying ? 'animate-pulse' : 'h-1.5 opacity-30'
          }`}
          style={{
            height: isPlaying ? `${Math.random() * 24 + 8}px` : '4px',
            animationDelay: `${i * 0.1}s`
          }}
        />
      ))}
    </div>
  );
};
