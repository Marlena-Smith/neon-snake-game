
import React from 'react';
import { Direction } from '../types';

interface ControlsProps {
  onDirectionChange: (dir: Direction) => void;
  currentDirection: Direction;
}

const Controls: React.FC<ControlsProps> = ({ onDirectionChange, currentDirection }) => {
  // Reduced button size from w-16 h-16 to w-12 h-12
  const btnClass = "w-16 h-16 flex items-center justify-center rounded-lg bg-white/10 active:bg-white/30 border border-white/20 touch-none shadow-lg";
  
  const handlePress = (dir: Direction) => {
    // Prevent 180 degree turns
    const opposites = {
      [Direction.UP]: Direction.DOWN,
      [Direction.DOWN]: Direction.UP,
      [Direction.LEFT]: Direction.RIGHT,
      [Direction.RIGHT]: Direction.LEFT,
    };
    if (opposites[dir] !== currentDirection) {
      onDirectionChange(dir);
    }
  };

  return (
    <div className="flex flex-col items-center gap-1 mt-4 md:hidden">
      <button 
        className={btnClass} 
        onTouchStart={() => handlePress(Direction.UP)}
        onClick={() => handlePress(Direction.UP)}
      >
        <span className="text-xl">▲</span>
      </button>
      <div className="flex gap-8">
        <button 
          className={btnClass} 
          onTouchStart={() => handlePress(Direction.LEFT)}
          onClick={() => handlePress(Direction.LEFT)}
        >
          <span className="text-xl">◀</span>
        </button>
        <button 
          className={btnClass} 
          onTouchStart={() => handlePress(Direction.RIGHT)}
          onClick={() => handlePress(Direction.RIGHT)}
        >
          <span className="text-xl">▶</span>
        </button>
      </div>
      <button 
        className={btnClass} 
        onTouchStart={() => handlePress(Direction.DOWN)}
        onClick={() => handlePress(Direction.DOWN)}
      >
        <span className="text-xl">▼</span>
      </button>
    </div>
  );
};

export default Controls;
