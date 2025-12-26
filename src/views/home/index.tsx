import { FC, useEffect, useState } from 'react';

export const HomeView: FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <div className="flex min-h-screen flex-col bg-black text-white">
        {/* HEADER – fake Scrolly feed tabs */}
        <header className="flex items-center justify-center border-b border-white/10 py-3">
          <div className="flex items-center gap-2 rounded-full bg-white/5 px-2 py-1 text-[11px]">
            <button className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
              Feed
            </button>
            <button className="rounded-full px-3 py-1 text-slate-400">
              Casino
            </button>
            <button className="rounded-full px-3 py-1 text-slate-400">
              Kids
            </button>
          </div>
        </header>

        {/* MAIN – central game area (phone frame) */}
        <main className="flex flex-1 items-center justify-center px-4 py-3">
          <div className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.35)]">
            {/* Fake "feed card" top bar inside the phone */}
            <div className="flex items-center justify-between px-3 py-2 text-[10px] text-slate-400">
              <span className="rounded-full bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide">
                Scrolly Game
              </span>
              <span className="text-[9px] opacity-70">#NoCodeJam</span>
            </div>

            {/* The game lives INSIDE this phone frame */}
            <div className="flex h-[calc(100%-26px)] flex-col items-center justify-start px-3 pb-3 pt-1">
              <GameSandbox />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const GameSandbox: FC = () => {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [difficulty, setDifficulty] = useState<'slow' | 'fast' | 'ultra-fast' | 'faster'>('fast');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [bubbles, setBubbles] = useState<Array<{id: number; x: number; y: number; size: number; color: string; speed: number; letter: string}>>([]);
  const [combo, setCombo] = useState(0);
  const [particles, setParticles] = useState<Array<{id: number; x: number; y: number; vx: number; vy: number; color: string}>>([]);
  const [highScore, setHighScore] = useState(0);
  const [wrongKey, setWrongKey] = useState<string | null>(null);

  const colors = ['bg-pink-400', 'bg-purple-400', 'bg-blue-400', 'bg-cyan-400', 'bg-green-400', 'bg-yellow-400'];
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  const getDifficultySettings = () => {
    switch (difficulty) {
      case 'slow':
        return { speedMin: 0.5, speedMax: 1.0, spawnRate: 0.90, maxBubbles: 10 };
      case 'fast':
        return { speedMin: 1.2, speedMax: 1.8, spawnRate: 0.85, maxBubbles: 15 };
      case 'ultra-fast':
        return { speedMin: 2.0, speedMax: 3.0, spawnRate: 0.80, maxBubbles: 20 };
      case 'faster':
        return { speedMin: 3.0, speedMax: 4.5, spawnRate: 0.75, maxBubbles: 25 };
      default:
        return { speedMin: 1.2, speedMax: 1.8, spawnRate: 0.85, maxBubbles: 15 };
    }
  };

  const popBubble = (id: number, x: number, y: number, size: number) => {
    setBubbles(prev => prev.filter(b => b.id !== id));
    const points = Math.floor(size / 10) * (1 + combo);
    setScore(prev => prev + points);
    setCombo(prev => prev + 1);
    
    const newParticles = Array.from({length: 8}, (_, i) => ({
      id: Date.now() + i,
      x: x + size / 2,
      y: y + size / 2,
      vx: (Math.cos(i * Math.PI / 4) * 2),
      vy: (Math.sin(i * Math.PI / 4) * 2) - 3,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    setParticles(prev => [...prev, ...newParticles]);
    
    setTimeout(() => setCombo(0), 2000);
  };

  useEffect(() => {
    if (gameState !== 'playing') {
      setBubbles([]);
      setParticles([]);
      return;
    }

    const settings = getDifficultySettings();

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0.1) {
          setGameState('gameover');
          return 0;
        }
        return prev - 0.1;
      });

      setBubbles(prev => {
        const updated = prev.map(b => ({
          ...b,
          y: b.y + b.speed
        })).filter(b => b.y < 105);
        
        if (Math.random() > settings.spawnRate && updated.length < settings.maxBubbles) {
          const newBubble = {
            id: Date.now() + Math.random(),
            x: Math.random() * 85,
            y: -10,
            size: 40 + Math.random() * 30,
            color: colors[Math.floor(Math.random() * colors.length)],
            speed: settings.speedMin + Math.random() * (settings.speedMax - settings.speedMin),
            letter: letters[Math.floor(Math.random() * letters.length)]
          };
          return [...updated, newBubble];
        }
        
        return updated;
      });

      setParticles(prev => 
        prev.map(p => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + 0.5
        })).filter(p => p.y < 110)
      );
    }, 100);
    
    return () => clearInterval(interval);
  }, [gameState, difficulty]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const handleKeyPress = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      
      if (key.length !== 1 || !key.match(/[A-Z0-9]/)) return;
      
      setBubbles(currentBubbles => {
        const matchingBubble = currentBubbles.find(b => b.letter === key);
        
        if (matchingBubble) {
          popBubble(matchingBubble.id, matchingBubble.x, matchingBubble.y, matchingBubble.size);
        } else {
          setWrongKey(key);
          setTimeout(() => {
            setGameState('gameover');
          }, 800);
        }
        
        return currentBubbles;
      });
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState, combo]);

  useEffect(() => {
    if (gameState === 'playing') return;

    const handleSpacebar = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'menu') {
          startGame();
        } else if (gameState === 'gameover') {
          restartGame();
        }
      }
    };

    window.addEventListener('keydown', handleSpacebar);
    return () => window.removeEventListener('keydown', handleSpacebar);
  }, [gameState, score, highScore]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setTimeLeft(30);
    setBubbles([]);
    setCombo(0);
    setParticles([]);
    setWrongKey(null);
  };

  const restartGame = () => {
    if (score > highScore) {
      setHighScore(score);
    }
    setGameState('menu');
    setWrongKey(null);
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'slow': return 'bg-green-500 hover:bg-green-600';
      case 'fast': return 'bg-yellow-500 hover:bg-yellow-600';
      case 'ultra-fast': return 'bg-orange-500 hover:bg-orange-600';
      case 'faster': return 'bg-red-500 hover:bg-red-600';
      default: return 'bg-blue-500 hover:bg-blue-600';
    }
  };

  const getDifficultyEmoji = (diff: string) => {
    switch (diff) {
      case 'slow': return '🐢';
      case 'fast': return '🏃';
      case 'ultra-fast': return '⚡';
      case 'faster': return '🚀';
      default: return '🏃';
    }
  };

  return (
    <div className="relative w-full h-full max-w-md mx-auto bg-gradient-to-b from-sky-300 via-sky-200 to-blue-100 overflow-hidden rounded-3xl shadow-2xl" style={{aspectRatio: '9/16', minHeight: '600px'}}>
      
      {gameState === 'menu' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400">
          <div className="text-5xl mb-2 animate-bounce">🫧</div>
          <h1 className="text-4xl font-black text-white mb-1 drop-shadow-lg" style={{textShadow: '4px 4px 0px rgba(0,0,0,0.3)'}}>
            BUBBLE POP!
          </h1>
          
          <p className="text-base text-white font-bold mb-2 text-center drop-shadow">
            Tap bubbles or press keys!
          </p>
          <p className="text-xs text-yellow-200 font-bold mb-3 text-center drop-shadow">
            ⚠️ Wrong key = Game Over!
          </p>

          <div className="mb-4 w-full px-3">
            <p className="text-lg text-white font-black mb-2 text-center drop-shadow">
              CHOOSE DIFFICULTY:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setDifficulty('slow')}
                className={`${getDifficultyColor('slow')} ${difficulty === 'slow' ? 'ring-4 ring-white scale-105' : ''} text-white font-black py-3 px-3 rounded-2xl shadow-xl transition-all active:scale-95`}
              >
                <div className="text-2xl mb-1">{getDifficultyEmoji('slow')}</div>
                <div className="text-sm">SLOW</div>
              </button>
              <button
                onClick={() => setDifficulty('fast')}
                className={`${getDifficultyColor('fast')} ${difficulty === 'fast' ? 'ring-4 ring-white scale-105' : ''} text-white font-black py-3 px-3 rounded-2xl shadow-xl transition-all active:scale-95`}
              >
                <div className="text-2xl mb-1">{getDifficultyEmoji('fast')}</div>
                <div className="text-sm">MEDIUM</div>
              </button>
              <button
                onClick={() => setDifficulty('ultra-fast')}
                className={`${getDifficultyColor('ultra-fast')} ${difficulty === 'ultra-fast' ? 'ring-4 ring-white scale-105' : ''} text-white font-black py-3 px-3 rounded-2xl shadow-xl transition-all active:scale-95`}
              >
                <div className="text-2xl mb-1">{getDifficultyEmoji('ultra-fast')}</div>
                <div className="text-sm">FAST</div>
              </button>
              <button
                onClick={() => setDifficulty('faster')}
                className={`${getDifficultyColor('faster')} ${difficulty === 'faster' ? 'ring-4 ring-white scale-105' : ''} text-white font-black py-3 px-3 rounded-2xl shadow-xl transition-all active:scale-95`}
              >
                <div className="text-2xl mb-1">{getDifficultyEmoji('faster')}</div>
                <div className="text-sm">ULTRA-FAST</div>
              </button>
            </div>
          </div>

          {highScore > 0 && (
            <div className="text-xl text-yellow-200 font-bold mb-3 bg-black bg-opacity-30 px-4 py-2 rounded-full">
              🏆 Best: {highScore}
            </div>
          )}
          <button 
            onClick={startGame}
            className="text-xl font-black text-purple-600 bg-white px-8 py-4 rounded-full shadow-xl hover:scale-110 transition-transform active:scale-95"
          >
            START GAME
          </button>
          <p className="text-xs text-white font-semibold mt-3 drop-shadow">
            Press SPACEBAR to start ⌨️
          </p>
        </div>
      )}

      {gameState === 'playing' && (
        <>
          {wrongKey && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black bg-opacity-60">
              <div className="bg-red-500 border-8 border-white rounded-3xl p-8 shadow-2xl animate-pulse transform scale-110">
                <div className="text-7xl font-black text-white mb-3 text-center drop-shadow-lg" style={{textShadow: '4px 4px 0px rgba(0,0,0,0.5)'}}>
                  {wrongKey}
                </div>
                <div className="text-3xl font-black text-white text-center drop-shadow-lg" style={{textShadow: '3px 3px 0px rgba(0,0,0,0.5)'}}>
                  WRONG KEY! ❌
                </div>
              </div>
            </div>
          )}
          
          <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-10">
            <div className="bg-white bg-opacity-90 px-4 py-2 rounded-full shadow-lg">
              <span className="text-2xl font-black text-purple-600">🎯 {score}</span>
            </div>
            <div className={`bg-white bg-opacity-90 px-4 py-2 rounded-full shadow-lg ${timeLeft < 10 ? 'animate-pulse' : ''}`}>
              <span className={`text-2xl font-black ${timeLeft < 10 ? 'text-red-500' : 'text-blue-600'}`}>
                ⏱️ {Math.ceil(timeLeft)}
              </span>
            </div>
          </div>

          {combo > 0 && !wrongKey && (
            <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-20">
              <div className="text-3xl font-black text-yellow-400 animate-bounce drop-shadow-lg" style={{textShadow: '3px 3px 0px rgba(0,0,0,0.4)'}}>
                COMBO x{combo}! 🔥
              </div>
            </div>
          )}

          {bubbles.map(bubble => (
            <button
              key={bubble.id}
              onClick={() => popBubble(bubble.id, bubble.x, bubble.y, bubble.size)}
              className={`absolute ${bubble.color} rounded-full shadow-xl hover:scale-110 transition-transform cursor-pointer border-4 border-white border-opacity-50 flex items-center justify-center`}
              style={{
                left: `${bubble.x}%`,
                top: `${bubble.y}%`,
                width: `${bubble.size}px`,
                height: `${bubble.size}px`
              }}
            >
              <div className="absolute inset-2 bg-white bg-opacity-40 rounded-full"></div>
              <span className="relative z-10 text-white font-black drop-shadow-lg" style={{fontSize: `${bubble.size * 0.5}px`, textShadow: '2px 2px 4px rgba(0,0,0,0.5)'}}>
                {bubble.letter}
              </span>
            </button>
          ))}

          {particles.map(p => (
            <div
              key={p.id}
              className={`absolute w-3 h-3 ${p.color} rounded-full`}
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`
              }}
            />
          ))}
        </>
      )}

      {gameState === 'gameover' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600">
          <div className="text-6xl mb-4 animate-bounce">
            {wrongKey ? '❌' : score > highScore ? '🏆' : '🎮'}
          </div>
          <h1 className="text-4xl font-black text-white mb-3 drop-shadow-lg" style={{textShadow: '4px 4px 0px rgba(0,0,0,0.3)'}}>
            {wrongKey ? 'WRONG KEY!' : score > highScore ? 'NEW RECORD!' : 'GAME OVER!'}
          </h1>
          {wrongKey && (
            <div className="text-3xl font-black text-red-300 mb-4 drop-shadow-lg">
              You pressed: {wrongKey}
            </div>
          )}
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-3xl p-6 mb-6 shadow-2xl">
            <p className="text-4xl font-black text-yellow-300 mb-3 drop-shadow">
              SCORE: {score}
            </p>
            {highScore > 0 && score <= highScore && (
              <p className="text-2xl font-bold text-white">
                Best: {highScore}
              </p>
            )}
          </div>
          <button 
            onClick={restartGame}
            className="text-2xl font-black text-purple-600 bg-white px-10 py-5 rounded-full shadow-xl hover:scale-110 transition-transform active:scale-95"
          >
            PLAY AGAIN
          </button>
          <p className="text-sm text-white font-semibold mt-3 drop-shadow">
            Press SPACEBAR to play again ⌨️
          </p>
        </div>
      )}
    </div>
  );
};

export default HomeView;