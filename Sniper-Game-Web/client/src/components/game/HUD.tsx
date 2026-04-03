import { Shield, Target, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface HUDProps {
  ammo: number;
  maxAmmo: number;
  health: number;
  wave: number;
  score: number;
  coins: number;
  isReloading: boolean;
  reloadProgress: number;
  reloadFlash: boolean;
  onReload: () => void;
  gameState: string;
}

export function HUD({ ammo, maxAmmo, health, wave, score, coins, isReloading, reloadProgress, reloadFlash, onReload, gameState }: HUDProps) {
  const showReloadBtn = gameState === 'PLAYING';

  return (
    <div className="absolute inset-0 pointer-events-none select-none p-3 sm:p-6 flex flex-col justify-between font-mono z-20">
      
      {/* Top Bar */}
      <div className="flex justify-between items-start gap-2">
        <div className="bg-background/80 backdrop-blur-sm border border-primary/30 p-2 sm:p-4 rounded-br-2xl shadow-[0_0_15px_rgba(0,255,100,0.1)]">
          <div className="flex items-center gap-2 mb-1">
            <Target className="w-4 h-4 sm:w-5 sm:h-5 text-primary animate-pulse" />
            <span className="text-lg sm:text-2xl font-bold text-primary tracking-widest text-glow">
              WAVE {wave.toString().padStart(2, '0')}
            </span>
          </div>
          <div className="text-[10px] sm:text-sm text-muted-foreground uppercase tracking-wider">
            Wolf Pack
          </div>
        </div>

        <div className="flex gap-2 sm:gap-4">
          <div className="bg-background/80 backdrop-blur-sm border border-yellow-500/30 p-2 sm:p-4 rounded-b-2xl text-right shadow-[0_0_15px_rgba(255,200,0,0.1)]">
            <div className="text-xl sm:text-3xl font-display text-yellow-500 text-glow">
              {coins.toLocaleString()}
            </div>
            <div className="text-[10px] sm:text-xs text-yellow-500/60 uppercase">FUD Coin</div>
          </div>

          <div className="bg-background/80 backdrop-blur-sm border border-primary/30 p-2 sm:p-4 rounded-bl-2xl text-right shadow-[0_0_15px_rgba(0,255,100,0.1)]">
            <div className="text-xl sm:text-3xl font-display text-primary text-glow">
              {score.toLocaleString()}
            </div>
            <div className="text-[10px] sm:text-xs text-primary/60 uppercase">Score</div>
          </div>
        </div>
      </div>

      {/* Center: Reloading Indicator */}
      {isReloading && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-destructive font-bold text-lg sm:text-xl mb-2 animate-pulse">RELOADING...</div>
          <div className="w-40 sm:w-48 h-2 bg-secondary rounded-full overflow-hidden border border-destructive/50">
            <motion.div 
              className="h-full bg-destructive"
              initial={{ width: 0 }}
              animate={{ width: `${reloadProgress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>
      )}

      {/* Bottom Bar */}
      <div className="flex justify-between items-end gap-2">
        {/* Health */}
        <div className="bg-background/80 backdrop-blur-sm border border-destructive/30 p-2 sm:p-4 rounded-tr-2xl flex items-center gap-2 sm:gap-4">
          <Shield className={cn("w-6 h-6 sm:w-8 sm:h-8", health < 30 ? "text-destructive animate-pulse" : "text-primary")} />
          <div>
            <div className="text-lg sm:text-2xl font-bold font-mono tracking-widest text-foreground">
              {health}%
            </div>
            <div className="h-1.5 sm:h-2 w-20 sm:w-32 bg-secondary mt-1 rounded-sm overflow-hidden">
               <div 
                 className={cn("h-full transition-all duration-300", health < 30 ? "bg-destructive" : "bg-primary")} 
                 style={{ width: `${health}%` }}
               />
            </div>
          </div>
        </div>

        {/* Ammo + Reload Button */}
        <div className="flex flex-col items-end gap-2">
          {/* Reload Button — above ammo */}
          {showReloadBtn && (
            <button
              data-testid="button-reload"
              className={cn(
                "pointer-events-auto rounded-xl px-4 py-2 flex items-center gap-2 font-bold uppercase text-xs sm:text-sm tracking-wider border-2 transition-all duration-150 active:scale-95 select-none",
                isReloading
                  ? "bg-yellow-700/60 border-yellow-500/50 text-yellow-200 cursor-not-allowed"
                  : reloadFlash
                  ? "bg-red-600 border-red-400 text-white animate-[reloadFlash_0.4s_ease-in-out_infinite]"
                  : ammo === 0
                  ? "bg-red-900/70 border-red-500/60 text-red-200 hover:bg-red-700/80"
                  : "bg-background/80 border-primary/40 text-primary hover:bg-primary/20 hover:border-primary"
              )}
              onClick={(e) => { e.stopPropagation(); onReload(); }}
              disabled={isReloading}
            >
              <RotateCcw className={cn("w-4 h-4", isReloading && "animate-spin")} />
              <span>{isReloading ? "RELOADING..." : ammo === 0 ? "RELOAD NOW" : "RELOAD [R]"}</span>
            </button>
          )}

          {/* Ammo display */}
          <div className="bg-background/80 backdrop-blur-sm border border-primary/30 p-2 sm:p-3 rounded-tl-2xl">
            <div className="flex gap-1 sm:gap-1.5 mb-1 justify-end flex-wrap max-w-[180px] sm:max-w-xs">
              {Array.from({ length: maxAmmo }).map((_, i) => {
                const loaded = i < ammo;
                return (
                  <svg
                    key={i}
                    width="12"
                    height="28"
                    viewBox="0 0 12 28"
                    className={cn(
                      "transition-all duration-200 sm:w-[14px] sm:h-[34px]",
                      loaded ? "drop-shadow-[0_0_4px_rgba(0,255,100,0.7)]" : "opacity-20"
                    )}
                  >
                    {/* Casing body */}
                    <rect
                      x="2" y="10" width="8" height="16"
                      rx="1"
                      fill={loaded ? "hsl(142,70%,35%)" : "hsl(142,20%,18%)"}
                    />
                    {/* Casing rim at base */}
                    <rect
                      x="1" y="24" width="10" height="3"
                      rx="0.5"
                      fill={loaded ? "hsl(142,60%,25%)" : "hsl(142,15%,14%)"}
                    />
                    {/* Bullet neck */}
                    <rect
                      x="3" y="7" width="6" height="4"
                      fill={loaded ? "hsl(45,90%,55%)" : "hsl(45,20%,20%)"}
                    />
                    {/* Bullet ogive (tip) */}
                    <path
                      d="M3 7 Q6 0 9 7 Z"
                      fill={loaded ? "hsl(45,90%,60%)" : "hsl(45,20%,22%)"}
                    />
                    {/* Primer dot */}
                    <circle
                      cx="6" cy="26" r="1.5"
                      fill={loaded ? "hsl(142,80%,50%)" : "hsl(142,15%,12%)"}
                    />
                  </svg>
                );
              })}
            </div>
            <div className={cn("text-right text-sm sm:text-base font-bold tracking-widest", ammo === 0 ? "text-destructive animate-pulse" : "text-primary")}>
              {ammo === 0 ? "EMPTY!" : `${ammo}/${maxAmmo}`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
