
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameStatus, Direction, Point } from './types';
import GameBoard from './components/GameBoard';
import Controls from './components/Controls';
import { audioService } from './services/audioService';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const COMBO_THRESHOLD = 7000; // 7 seconds

const App: React.FC = () => {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(Direction.RIGHT);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lastEatTime, setLastEatTime] = useState(0);
  const [isCombo, setIsCombo] = useState(false);

  const gameLoopRef = useRef<number | null>(null);
  const directionRef = useRef<Direction>(Direction.RIGHT);

  // Initialize Audio
  useEffect(() => {
    audioService.load();
    const stored = localStorage.getItem('snake-high-score');
    if (stored) setHighScore(parseInt(stored));
  }, []);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Don't place food on snake
      const onSnake = currentSnake.some(s => s.x === newFood!.x && s.y === newFood!.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const gameOver = useCallback(() => {
    setStatus(GameStatus.GAMEOVER);
    audioService.stopBgm();
    audioService.playGameOver();
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snake-high-score', score.toString());
    }
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
  }, [score, highScore]);

  const startGame = () => {
    audioService.playStart();
    audioService.startBgm();
    setSnake([{ x: 10, y: 10 }]);
    setDirection(Direction.RIGHT);
    directionRef.current = Direction.RIGHT;
    setScore(0);
    setStatus(GameStatus.PLAYING);
    setFood(generateFood([{ x: 10, y: 10 }]));
    setLastEatTime(0);
    setIsCombo(false);
  };

  const moveSnake = useCallback(() => {
    setSnake((prev) => {
      const head = prev[0];
      const newHead = { ...head };

      switch (directionRef.current) {
        case Direction.UP: newHead.y -= 1; break;
        case Direction.DOWN: newHead.y += 1; break;
        case Direction.LEFT: newHead.x -= 1; break;
        case Direction.RIGHT: newHead.x += 1; break;
      }

      // Wall collision
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        gameOver();
        return prev;
      }

      // Body collision
      if (prev.some(s => s.x === newHead.x && s.y === newHead.y)) {
        gameOver();
        return prev;
      }

      const newSnake = [newHead, ...prev];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        const now = Date.now();
        const combo = lastEatTime > 0 && (now - lastEatTime <= COMBO_THRESHOLD);
        
        if (combo) {
          setScore(s => s + 30);
          audioService.playCombo();
          setIsCombo(true);
        } else {
          setScore(s => s + 10);
          audioService.playEat();
          setIsCombo(false);
        }
        
        setLastEatTime(now);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
        // Clear combo if time passed
        if (lastEatTime > 0 && Date.now() - lastEatTime > COMBO_THRESHOLD) {
            setIsCombo(false);
        }
      }

      return newSnake;
    });
  }, [food, gameOver, generateFood, lastEatTime]);

  useEffect(() => {
    if (status === GameStatus.PLAYING) {
      gameLoopRef.current = window.setInterval(moveSnake, INITIAL_SPEED);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [status, moveSnake]);

  // Handle keyboard
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const opposites = {
        [Direction.UP]: Direction.DOWN,
        [Direction.DOWN]: Direction.UP,
        [Direction.LEFT]: Direction.RIGHT,
        [Direction.RIGHT]: Direction.LEFT,
      };
      let newDir: Direction | null = null;
      if (e.key === 'ArrowUp') newDir = Direction.UP;
      if (e.key === 'ArrowDown') newDir = Direction.DOWN;
      if (e.key === 'ArrowLeft') newDir = Direction.LEFT;
      if (e.key === 'ArrowRight') newDir = Direction.RIGHT;

      if (newDir && opposites[newDir] !== directionRef.current) {
        setDirection(newDir);
        directionRef.current = newDir;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-2 safe-area-inset">
      <div className="w-full max-w-md flex flex-col items-center">
        
        {/* Header Stats - reduced margin */}
        <div className="w-full flex justify-between items-center mb-4 px-4">
          <div className="text-center">
            <p className="text-[10px] text-gray-400 uppercase tracking-widest">Score</p>
            <p className="text-2xl font-bold neon-text text-[#39FF14]">{score}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-gray-400 uppercase tracking-widest">Best</p>
            <p className="text-2xl font-bold text-white/80">{highScore}</p>
          </div>
        </div>

        {/* Combo Indicator - reduced height/margin */}
        <div className={`h-6 mb-2 transition-all duration-300 ${isCombo ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
          <span className="bg-[#39FF14]/20 border border-[#39FF14] text-[#39FF14] px-3 py-0.5 rounded-full text-xs font-black animate-pulse">
            COMBO X3 ACTIVE!
          </span>
        </div>

        {/* Main Game Area */}
        <div className="relative group scale-[0.9] sm:scale-100 origin-center">
          <GameBoard snake={snake} food={food} gridSize={GRID_SIZE} />
          
          {status !== GameStatus.PLAYING && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm rounded-xl transition-all">
              {status === GameStatus.GAMEOVER && (
                <div className="text-center mb-4 animate-bounce">
                    <h2 className="text-3xl font-black text-red-500 mb-1">GAME OVER</h2>
                    <p className="text-white/60 text-sm">Final Score: {score}</p>
                </div>
              )}
              <button 
                onClick={startGame}
                className="group relative inline-flex items-center justify-center px-6 py-3 font-bold text-white transition-all duration-200 bg-green-600 font-pj rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 shadow-[0_0_20px_rgba(57,255,20,0.4)]"
              >
                {status === GameStatus.IDLE ? 'START GAME' : 'RESTART'}
              </button>
            </div>
          )}
        </div>

        {/* Controls - reduced margin */}
        <div className="w-full mt-4">
          <Controls onDirectionChange={(dir) => {
            setDirection(dir);
            directionRef.current = dir;
          }} />
        </div>
      </div>
    </div>
  );
};

export default App;
            </div>
          )}
        </div>

        {/* Controls - integrated with smaller gaps */}
        <Controls 
          currentDirection={direction} 
          onDirectionChange={(dir) => {
            setDirection(dir);
            directionRef.current = dir;
          }} 
        />

        <p className="mt-4 text-[10px] text-gray-500 md:block hidden">
          Use Arrow Keys to control the snake
        </p>
      </div>
    </div>
  );
};

export default App;
