import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { HUD } from "@/components/game/HUD";
import { ScopeOverlay } from "@/components/game/ScopeOverlay";
import { ShopOverlay } from "@/components/game/ShopOverlay";
import { InstructionsOverlay } from "@/components/game/InstructionsOverlay";
import { GAME_CONSTANTS, GameState } from "@/game/constants";
import { Zombie, Particle, TextParticle } from "@/game/GameEngine";
import { useSubmitScore } from "@/hooks/use-scores";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

class AudioManager {
  ctx: AudioContext;

  constructor() {
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }

  playTone(freq: number, type: OscillatorType, duration: number, vol = 0.1) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  shot() { this.playTone(150, 'sawtooth', 0.1, 0.3); this.playTone(100, 'square', 0.2, 0.2); }
  empty() { this.playTone(800, 'square', 0.05, 0.05); }
  reload() { this.playTone(400, 'sine', 0.3, 0.1); }
  hit() { this.playTone(500, 'triangle', 0.1, 0.1); }
  headshot() {
    this.playTone(900, 'sine', 0.08, 0.15);
    this.playTone(1200, 'sine', 0.12, 0.12);
  }
}

export default function GamePage() {
  const [, setLocation] = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [showInstructions, setShowInstructions] = useState(false);

  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [wave, setWave] = useState(1);
  const [health, setHealth] = useState(100);
  const [ammo, setAmmo] = useState(GAME_CONSTANTS.WEAPON.MAG_SIZE);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isReloading, setIsReloading] = useState(false);
  const [reloadProgress, setReloadProgress] = useState(0);
  const [reloadFlash, setReloadFlash] = useState(false);
  const reloadStartTime = useRef<number>(0);
  const reloadDuration = useRef<number>(0);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [upgrades, setUpgrades] = useState({ damage: 1, reload: 1, mag: 1 });

  const audio = useRef<AudioManager>();
  const submitScore = useSubmitScore();

  const wolves = useRef<Zombie[]>([]);
  const particles = useRef<Particle[]>([]);
  const textParticles = useRef<TextParticle[]>([]);
  const lastTime = useRef<number>(0);
  const spawnTimer = useRef<number>(0);
  const frameId = useRef<number>(0);

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [waveKillCount, setWaveKillCount] = useState(0);

  useEffect(() => {
    audio.current = new AudioManager();

    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }
    };
    window.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      if (canvasRef.current && containerRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId.current);
    };
  }, []);

  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    const gameLoop = (time: number) => {
      const deltaTime = time - lastTime.current;
      lastTime.current = time;

      ctx.fillStyle = '#0a0f0d';
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

      ctx.save();
      if (isZoomed) {
        const zoomScale = 2.5;
        ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2);
        ctx.scale(zoomScale, zoomScale);
        ctx.translate(-mousePos.x, -mousePos.y);
      }

      // Ground
      ctx.fillStyle = '#111a15';
      ctx.fillRect(0, ctx.canvas.height - 150, ctx.canvas.width, 150);

      // Spawn wolves
      spawnTimer.current += deltaTime;
      const currentSpawnRate = Math.max(500, GAME_CONSTANTS.WAVE.SPAWN_INTERVAL_BASE * Math.pow(GAME_CONSTANTS.WAVE.DIFFICULTY_MULTIPLIER, wave));
      const totalWolvesInWave = 5 + wave * 2;
      const spawnedCount = wolves.current.filter(z => !z.isDead).length + waveKillCount;

      if (spawnTimer.current > currentSpawnRate && spawnedCount < totalWolvesInWave) {
        spawnTimer.current = 0;
        const typeRoll = Math.random();
        let type: keyof typeof GAME_CONSTANTS.ZOMBIE_TYPES = 'WALKER';
        if (wave > 2 && typeRoll > 0.7) type = 'RUNNER';
        if (wave > 4 && typeRoll > 0.9) type = 'TANK';

        wolves.current.push(new Zombie(
          type,
          -50,
          (ctx.canvas.height / 2) - 50 + (Math.random() * 100),
          1 + (wave * 0.1)
        ));
      }

      // Update & draw wolves
      for (let i = wolves.current.length - 1; i >= 0; i--) {
        const z = wolves.current[i];
        z.update(deltaTime);
        z.draw(ctx, isZoomed, { x: 0, y: 0 });

        if (z.x > ctx.canvas.width) {
          setHealth(prev => Math.max(0, prev - 10));
          wolves.current.splice(i, 1);
          audio.current?.hit();
          setWaveKillCount(prev => prev + 1);
        }
      }

      // Particles
      for (let i = particles.current.length - 1; i >= 0; i--) {
        const p = particles.current[i];
        p.update();
        p.draw(ctx);
        if (p.life <= 0) particles.current.splice(i, 1);
      }

      ctx.restore();

      // Text particles drawn in screen space (no zoom transform)
      for (let i = textParticles.current.length - 1; i >= 0; i--) {
        const tp = textParticles.current[i];
        tp.update();
        tp.draw(ctx);
        if (tp.life <= 0) textParticles.current.splice(i, 1);
      }

      // Wave complete
      if (waveKillCount >= totalWolvesInWave && wolves.current.length === 0) {
        setWaveKillCount(0);
        setGameState('SHOP');
        setHealth(prev => Math.min(100, prev + 20));
      }

      if (health <= 0) {
        setGameState('GAMEOVER');
        return;
      }

      frameId.current = requestAnimationFrame(gameLoop);
    };

    frameId.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(frameId.current);
  }, [gameState, wave, health, isZoomed, mousePos, waveKillCount]);

  const triggerReloadFlash = () => {
    setReloadFlash(true);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => setReloadFlash(false), 1500);
  };

  const handleShoot = (e: React.MouseEvent) => {
    if (gameState !== 'PLAYING') return;
    if (isReloading) return;

    if (ammo <= 0) {
      audio.current?.empty();
      triggerReloadFlash();
      return;
    }

    setReloadFlash(false);
    setAmmo(prev => prev - 1);
    audio.current?.shot();

    const rect = canvasRef.current!.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let targetX = mouseX;
    let targetY = mouseY;

    if (isZoomed) {
      const zoomScale = 2.5;
      const centerX = canvasRef.current!.width / 2;
      const centerY = canvasRef.current!.height / 2;
      targetX = (mouseX - centerX) / zoomScale + mousePos.x;
      targetY = (mouseY - centerY) / zoomScale + mousePos.y;
    }

    for (let i = wolves.current.length - 1; i >= 0; i--) {
      const z = wolves.current[i];
      const hit = z.checkHit(targetX, targetY);

      if (hit) {
        const impactX = mouseX;
        const impactY = mouseY;

        // Blood/fur particles
        for (let j = 0; j < 6; j++) {
          particles.current.push(new Particle(targetX, targetY, hit.headshot ? '#cc4400' : '#771100'));
        }

        const damage = GAME_CONSTANTS.WEAPON.BASE_DAMAGE
          * (1 + (upgrades.damage * 0.2))
          * (hit.headshot ? GAME_CONSTANTS.WEAPON.HEADSHOT_MULTIPLIER : 1);
        z.hp -= damage;

        if (hit.headshot) {
          audio.current?.headshot();
          // Gold spark particles for headshot
          for (let j = 0; j < 8; j++) {
            particles.current.push(new Particle(targetX, targetY, '#FFD700'));
          }
          // Floating headshot text
          textParticles.current.push(new TextParticle(impactX, impactY - 20, 'HEADSHOT!', '#FFD700', 16));
        }

        if (z.hp <= 0) {
          const stats = GAME_CONSTANTS.ZOMBIE_TYPES[z.type];
          const scoreBonus = hit.headshot ? 2 : 1;
          const coinBonus = hit.headshot ? 2 : 1;
          const earnedScore = stats.score * scoreBonus;
          const earnedCoins = stats.coins * coinBonus;

          setScore(prev => prev + earnedScore);
          setCoins(prev => prev + earnedCoins);
          wolves.current.splice(i, 1);
          setWaveKillCount(prev => prev + 1);

          // Show takedown reward
          textParticles.current.push(
            new TextParticle(impactX, impactY - 40, `+${earnedCoins} FUD`, '#FFD700', 13)
          );
          if (hit.headshot) {
            textParticles.current.push(
              new TextParticle(impactX, impactY - 58, `+${earnedScore} PTS`, '#00ff88', 12)
            );
          }
        }
        break;
      }
    }
  };

  const handleReload = () => {
    if (isReloading || gameState === 'SHOP' || ammo >= GAME_CONSTANTS.WEAPON.MAG_SIZE + upgrades.mag) return;

    setIsReloading(true);
    setReloadFlash(false);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    audio.current?.reload();

    reloadDuration.current = GAME_CONSTANTS.WEAPON.RELOAD_TIME * (1 - ((upgrades.reload - 1) * 0.15));
    reloadStartTime.current = Date.now();
  };

  useEffect(() => {
    if (!isReloading || gameState === 'SHOP') return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - reloadStartTime.current;
      const progress = Math.min(100, (elapsed / reloadDuration.current) * 100);
      setReloadProgress(progress);

      if (progress >= 100) {
        setAmmo(GAME_CONSTANTS.WEAPON.MAG_SIZE + upgrades.mag);
        setIsReloading(false);
        setReloadProgress(0);
        setReloadFlash(false);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isReloading, gameState, upgrades.mag, upgrades.reload]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'r') handleReload();
      if (key === 'shift') setIsZoomed(true);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'shift') setIsZoomed(false);
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [ammo, isReloading, upgrades]);

  const handleGameOver = async () => {
    const username = prompt("Enter callsign for records:") || "Anonymous";
    await submitScore.mutateAsync({ username, score, wave });
    setLocation('/scores');
  };

  useEffect(() => {
    if (gameState === 'GAMEOVER') {
      handleGameOver();
    }
  }, [gameState]);

  const nextWave = () => {
    setWave(prev => prev + 1);
    setGameState('PLAYING');
    setHealth(prev => Math.min(100, prev + 20));
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden cursor-crosshair font-mono" ref={containerRef}>

      <div className="absolute inset-0 pointer-events-none z-30 scanline opacity-20" />
      <div className="absolute inset-0 pointer-events-none z-30 vignette" />
      <div className="absolute inset-0 pointer-events-none z-30 crt-flicker opacity-[0.02]" />

      {/* Menu */}
      {gameState === 'MENU' && !showInstructions && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90">
          <div className="text-center px-4">
            <h1 className="text-5xl md:text-8xl font-display text-primary mb-4 text-glow tracking-widest">
              WOLF SNIPER
            </h1>
            <p className="text-muted-foreground mb-8 text-lg md:text-xl font-mono uppercase">
              The wolf pack is advancing. Take them down.
            </p>
            <Button
              size="lg"
              onClick={() => setShowInstructions(true)}
              className="text-xl px-12 py-6 bg-primary text-black hover:bg-primary/80 font-bold"
              data-testid="button-start-mission"
            >
              <Play className="mr-2 w-6 h-6" /> START MISSION
            </Button>
          </div>
        </div>
      )}

      {showInstructions && (
        <InstructionsOverlay onDismiss={() => { setShowInstructions(false); setGameState('PLAYING'); }} />
      )}

      {/* HUD with integrated reload button */}
      <HUD
        ammo={ammo}
        maxAmmo={GAME_CONSTANTS.WEAPON.MAG_SIZE + upgrades.mag}
        health={health}
        wave={wave}
        score={score}
        coins={coins}
        isReloading={isReloading}
        reloadProgress={reloadProgress}
        reloadFlash={reloadFlash}
        onReload={handleReload}
        gameState={gameState}
      />

      <ScopeOverlay isZoomed={isZoomed} mousePos={mousePos} permanent={true} />

      <ShopOverlay
        isOpen={gameState === 'SHOP'}
        coins={coins}
        onClose={nextWave}
        upgrades={upgrades}
        onUpgrade={(type, cost) => {
          if (coins >= cost) {
            setCoins(c => c - cost);
            const newUpgrades = { ...upgrades, [type]: upgrades[type] + 1 };
            setUpgrades(newUpgrades);
            setAmmo(GAME_CONSTANTS.WEAPON.MAG_SIZE + newUpgrades.mag);
            setIsReloading(false);
            setReloadProgress(0);
          }
        }}
      />

      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        onMouseDown={handleShoot}
        onContextMenu={(e) => {
          e.preventDefault();
          setIsZoomed(!isZoomed);
        }}
      />

      {gameState === 'PLAYING' && (
        <Button
          variant="outline"
          className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-black/50 border-primary/20 hover:bg-primary/20 text-xs"
          onClick={() => setGameState('SHOP')}
        >
          OPEN SHOP (PAUSE)
        </Button>
      )}
    </div>
  );
}
