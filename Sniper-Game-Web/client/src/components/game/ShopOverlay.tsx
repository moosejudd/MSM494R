import { Zap, Crosshair, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { GAME_CONSTANTS } from "@/game/constants";
import { useEffect } from "react";

interface ShopOverlayProps {
  isOpen: boolean;
  coins: number;
  onClose: () => void;
  onUpgrade: (type: 'damage' | 'reload' | 'mag', cost: number) => void;
  upgrades: {
    damage: number;
    reload: number;
    mag: number;
  };
}

export function ShopOverlay({ isOpen, coins, onClose, onUpgrade, upgrades }: ShopOverlayProps) {
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const canvas = document.querySelector('canvas');
    if (canvas) canvas.style.pointerEvents = 'none';
    return () => {
      document.body.style.overflow = '';
      if (canvas) canvas.style.pointerEvents = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const calculateCost = (basePrice: number, scale: number, level: number) => {
    return Math.floor(basePrice * Math.pow(scale, level - 1));
  };

  const ITEMS = [
    { 
      id: 'damage', 
      label: 'High Velocity Rounds', 
      icon: Crosshair, 
      cost: calculateCost(GAME_CONSTANTS.UPGRADES.DAMAGE.basePrice, GAME_CONSTANTS.UPGRADES.DAMAGE.scale, upgrades.damage), 
      level: upgrades.damage,
      desc: 'Increases base damage by 20%.'
    },
    { 
      id: 'reload', 
      label: 'Quick Mag Release', 
      icon: Zap, 
      cost: calculateCost(GAME_CONSTANTS.UPGRADES.RELOAD.basePrice, GAME_CONSTANTS.UPGRADES.RELOAD.scale, upgrades.reload), 
      level: upgrades.reload,
      desc: 'Reduces reload time by 15%.'
    },
    { 
      id: 'mag', 
      label: 'Extended Magazine', 
      icon: Package, 
      cost: calculateCost(GAME_CONSTANTS.UPGRADES.AMMO.basePrice, GAME_CONSTANTS.UPGRADES.AMMO.scale, upgrades.mag), 
      level: upgrades.mag,
      desc: 'Adds +1 round capacity.'
    }
  ] as const;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md pointer-events-auto flex flex-col">
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full h-full flex flex-col relative"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent z-10" />

        <div className="shrink-0 p-3 sm:p-6 border-b border-primary/20">
          <div className="max-w-2xl mx-auto flex justify-between items-center gap-2">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-3xl font-display text-primary uppercase text-glow truncate" data-testid="text-shop-title">Tactical Supply</h2>
              <p className="text-muted-foreground font-mono text-[10px] sm:text-sm mt-0.5">Acquire upgrades for next wave.</p>
            </div>
            <div className="text-right shrink-0">
               <div className="text-[10px] sm:text-xs text-muted-foreground uppercase">FUD Coin</div>
               <div className="text-lg sm:text-2xl font-mono text-yellow-500 font-bold" data-testid="text-shop-coins">{coins} FUD</div>
            </div>
          </div>
        </div>

        <div
          className="flex-1 overflow-y-auto overscroll-contain min-h-0"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className="max-w-2xl mx-auto p-3 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {ITEMS.map((item) => (
                <div key={item.id} className="bg-secondary/30 border border-primary/10 rounded-xl p-3 sm:p-5 flex flex-col" data-testid={`card-upgrade-${item.id}`}>
                  <div className="flex justify-between items-center mb-2 sm:mb-3">
                    <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg text-primary">
                      <item.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="flex items-center gap-2">
                      {item.id === 'reload' && item.level >= 7 && (
                        <span className="text-[10px] font-mono text-yellow-500 uppercase font-bold animate-pulse">MAX</span>
                      )}
                      <div className="text-[10px] sm:text-xs font-mono bg-black/40 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-muted-foreground">
                        LVL {item.level}
                      </div>
                    </div>
                  </div>
                  
                  <h3 className="text-sm sm:text-base font-bold font-ui uppercase mb-0.5 sm:mb-1 text-foreground">{item.label}</h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mb-3 flex-1">{item.desc}</p>
                  
                  <Button 
                    onClick={() => onUpgrade(item.id, item.cost)}
                    disabled={coins < item.cost || (item.id === 'reload' && item.level >= 7)}
                    size="sm"
                    className="w-full bg-primary/20 hover:bg-primary text-primary hover:text-black border border-primary/50 disabled:opacity-30 text-xs sm:text-sm"
                    data-testid={`button-upgrade-${item.id}`}
                  >
                    {item.id === 'reload' && item.level >= 7 ? 'MAX LEVEL' : `BUY [-${item.cost} FUD]`}
                  </Button>
                </div>
              ))}
            </div>

            {upgrades.reload >= 7 && (
              <div className="text-center py-2">
                <p className="text-yellow-500 font-mono text-[10px] sm:text-xs animate-pulse uppercase tracking-tighter">
                  RELOAD SPEED AT MAXIMUM CAPACITY
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0 border-t border-primary/20 bg-background p-3 sm:p-6" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <div className="max-w-2xl mx-auto">
            <Button 
              onClick={onClose}
              size="lg"
              className="w-full bg-primary text-black font-bold text-sm sm:text-lg transition-all shadow-[0_0_20px_rgba(0,255,100,0.3)] uppercase tracking-widest h-11 sm:h-12"
              data-testid="button-next-wave"
            >
              CONTINUE MISSION
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
