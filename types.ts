
export type Point = {
  x: number;
  y: number;
};

export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT'
}

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER'
}

export interface GameState {
  snake: Point[];
  direction: Direction;
  food: Point;
  score: number;
  highScore: number;
  status: GameStatus;
  lastEatTime: number;
  comboActive: boolean;
}
