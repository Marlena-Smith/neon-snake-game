
import React, { useRef, useEffect } from 'react';
import { Point, Direction } from '../types';

interface GameBoardProps {
  snake: Point[];
  food: Point;
  gridSize: number;
}

const GameBoard: React.FC<GameBoardProps> = ({ snake, food, gridSize }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / gridSize;

    // Clear background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (subtle)
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw Food
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#FF3131';
    ctx.fillStyle = '#FF3131';
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 3,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw Snake with Gradient Neon Green
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      // Head is brightest, Tail is dimmest
      const intensity = 1 - (index / snake.length) * 0.8;
      const alpha = Math.max(0.2, intensity);
      
      ctx.shadowBlur = isHead ? 20 : 10;
      ctx.shadowColor = `rgba(57, 255, 20, ${alpha})`;
      ctx.fillStyle = `rgba(57, 255, 20, ${alpha})`;

      const padding = 2;
      ctx.fillRect(
        segment.x * cellSize + padding,
        segment.y * cellSize + padding,
        cellSize - padding * 2,
        cellSize - padding * 2
      );

      // Add a small detail to the head
      if (isHead) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(
            segment.x * cellSize + cellSize/4,
            segment.y * cellSize + cellSize/4,
            2, 2
        );
      }
    });

    // Reset shadow
    ctx.shadowBlur = 0;
  }, [snake, food, gridSize]);

  return (
    <div className="relative border-4 border-green-500/30 rounded-xl overflow-hidden shadow-[0_0_30px_rgba(57,255,20,0.1)]">
      <canvas
        ref={canvasRef}
        width={350}
        height={350}
        className="max-w-full aspect-square"
      />
    </div>
  );
};

export default GameBoard;
