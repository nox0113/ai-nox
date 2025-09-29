'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

type Position = {
  x: number;
  y: number;
};

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export default function SnakeGame() {
  // 游戏常量
  const GRID_SIZE = 20;
  const CELL_SIZE = 20;
  const INITIAL_SPEED = 150; // 毫秒

  // 游戏状态
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const directionRef = useRef(direction);
  const gameOverRef = useRef(gameOver);
  const isPausedRef = useRef(isPaused);

  // 生成食物位置
  const generateFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };

    // 确保食物不在蛇身上
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (isOnSnake) {
      return generateFood();
    }

    return newFood;
  }, [snake]);

  // 初始化食物
  useEffect(() => {
    setFood(generateFood());
  }, [generateFood]);

  // 处理键盘输入
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 暂停/继续游戏
      if (e.key === ' ' || e.key.toLowerCase() === ' ') {
        setIsPaused(prev => !prev);
        return;
      }

      if (gameOverRef.current || isPausedRef.current) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (directionRef.current !== 'DOWN') {
            setDirection('UP');
            directionRef.current = 'UP';
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (directionRef.current !== 'UP') {
            setDirection('DOWN');
            directionRef.current = 'DOWN';
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (directionRef.current !== 'RIGHT') {
            setDirection('LEFT');
            directionRef.current = 'LEFT';
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (directionRef.current !== 'LEFT') {
            setDirection('RIGHT');
            directionRef.current = 'RIGHT';
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 游戏主循环
  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        // 根据方向移动蛇头
        switch (directionRef.current) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // 检查是否撞墙
        if (
          head.x < 0 || 
          head.x >= GRID_SIZE || 
          head.y < 0 || 
          head.y >= GRID_SIZE
        ) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        // 检查是否撞到自己
        if (prevSnake.some((segment, index) => index > 0 && segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];
        
        // 检查是否吃到食物
        if (head.x === food.x && head.y === food.y) {
          // 生成新食物
          setFood(generateFood());
          // 增加分数
          setScore(prev => prev + 10);
          // 增加速度（但设置最小间隔）
          if (speed > 50) {
            setSpeed(prev => prev - 5);
          }
        } else {
          // 移除尾部
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [food, generateFood, gameOver, isPaused, speed]);

  // 更新ref以在回调中使用最新值
  useEffect(() => {
    directionRef.current = direction;
    gameOverRef.current = gameOver;
    isPausedRef.current = isPaused;
  }, [direction, gameOver, isPaused]);

  // 重置游戏
  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood());
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    gameOverRef.current = false;
    setIsPaused(false);
    isPausedRef.current = false;
    setScore(0);
    setSpeed(INITIAL_SPEED);
  };

  // 移动控制按钮
  const handleDirectionChange = (newDirection: Direction) => {
    if (gameOver || isPaused) return;
    
    switch (newDirection) {
      case 'UP':
        if (directionRef.current !== 'DOWN') {
          setDirection('UP');
          directionRef.current = 'UP';
        }
        break;
      case 'DOWN':
        if (directionRef.current !== 'UP') {
          setDirection('DOWN');
          directionRef.current = 'DOWN';
        }
        break;
      case 'LEFT':
        if (directionRef.current !== 'RIGHT') {
          setDirection('LEFT');
          directionRef.current = 'LEFT';
        }
        break;
      case 'RIGHT':
        if (directionRef.current !== 'LEFT') {
          setDirection('RIGHT');
          directionRef.current = 'RIGHT';
        }
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* 游戏标题和分数 */}
        <div className="bg-gradient-to-r from-green-400 to-blue-500 p-6 text-center">
          <h1 className="text-3xl font-bold text-white">Snake Game</h1>
          <div className="mt-2 flex justify-between items-center">
            <div className="text-white font-semibold">Score: {score}</div>
            <div className="text-white font-semibold">Speed: {Math.round((INITIAL_SPEED - speed) / 5) + 1}</div>
          </div>
        </div>

        {/* 游戏区域 */}
        <div className="p-4 flex flex-col items-center">
          <div 
            className="relative bg-gray-100 border-2 border-gray-300 rounded-lg overflow-hidden"
            style={{ 
              width: GRID_SIZE * CELL_SIZE, 
              height: GRID_SIZE * CELL_SIZE 
            }}
          >
            {/* 游戏网格 */}
            <div className="absolute inset-0 grid grid-cols-20 grid-rows-20">
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => (
                <div 
                  key={index} 
                  className="border border-gray-200" 
                />
              ))}
            </div>
            
            {/* 蛇 */}
            {snake.map((segment, index) => (
              <div
                key={index}
                className={`absolute ${index === 0 ? 'bg-green-600 rounded-sm' : 'bg-green-400'}`}
                style={{
                  width: CELL_SIZE - 1,
                  height: CELL_SIZE - 1,
                  left: segment.x * CELL_SIZE,
                  top: segment.y * CELL_SIZE,
                  zIndex: snake.length - index,
                }}
              />
            ))}
            
            {/* 食物 */}
            <div
              className="absolute bg-red-500 rounded-full animate-pulse"
              style={{
                width: CELL_SIZE - 2,
                height: CELL_SIZE - 2,
                left: food.x * CELL_SIZE + 1,
                top: food.y * CELL_SIZE + 1,
              }}
            />
            
            {/* 游戏结束覆盖层 */}
            {gameOver && (
              <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                <div className="text-center p-4">
                  <h2 className="text-2xl font-bold text-white mb-2">Game Over!</h2>
                  <p className="text-white mb-4">Final Score: {score}</p>
                  <button
                    onClick={resetGame}
                    className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
                  >
                    Play Again
                  </button>
                </div>
              </div>
            )}
            
            {/* 暂停覆盖层 */}
            {isPaused && !gameOver && (
              <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-white">PAUSED</h2>
                  <p className="text-white mt-2">Press SPACE to continue</p>
                </div>
              </div>
            )}
          </div>
          
          {/* 控制按钮 - 仅在移动设备上显示 */}
          <div className="mt-6 md:hidden">
            <div className="grid grid-cols-3 gap-2 w-48 mx-auto">
              <div></div>
              <button
                onClick={() => handleDirectionChange('UP')}
                className="bg-gray-200 hover:bg-gray-300 h-12 rounded-lg flex items-center justify-center text-xl font-bold"
                aria-label="Move Up"
              >
                ↑
              </button>
              <div></div>
              
              <button
                onClick={() => handleDirectionChange('LEFT')}
                className="bg-gray-200 hover:bg-gray-300 h-12 rounded-lg flex items-center justify-center text-xl font-bold"
                aria-label="Move Left"
              >
                ←
              </button>
              <button
                onClick={() => handleDirectionChange('DOWN')}
                className="bg-gray-200 hover:bg-gray-300 h-12 rounded-lg flex items-center justify-center text-xl font-bold"
                aria-label="Move Down"
              >
                ↓
              </button>
              <button
                onClick={() => handleDirectionChange('RIGHT')}
                className="bg-gray-200 hover:bg-gray-300 h-12 rounded-lg flex items-center justify-center text-xl font-bold"
                aria-label="Move Right"
              >
                →
              </button>
            </div>
            
            <div className="mt-4 flex justify-center">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded mr-2"
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={resetGame}
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
              >
                Restart
              </button>
            </div>
          </div>
          
          {/* 桌面控制提示 */}
          <div className="mt-6 hidden md:block text-center text-gray-600">
            <p>Use arrow keys or WASD to control the snake</p>
            <p>Press SPACE to pause/resume the game</p>
          </div>
        </div>
        
        {/* 桌面控制按钮 */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 hidden md:flex justify-center space-x-4">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>
          <button
            onClick={resetGame}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
          >
            Restart
          </button>
        </div>
      </div>
      
      <div className="mt-6 text-center text-gray-600">
        <p>Desktop: Arrow keys or WASD to move | Space to pause</p>
        <p>Mobile: On-screen controls</p>
      </div>
    </div>
  );
}