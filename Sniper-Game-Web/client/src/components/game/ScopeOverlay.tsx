import { motion, AnimatePresence } from "framer-motion";

interface ScopeOverlayProps {
  isZoomed: boolean;
  mousePos: { x: number; y: number };
  permanent?: boolean;
}

export function ScopeOverlay({ isZoomed, mousePos, permanent = false }: ScopeOverlayProps) {
  return (
    <AnimatePresence>
      {(isZoomed || permanent) && (
        <motion.div
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ 
            opacity: isZoomed ? 1 : 0.3, 
            scale: isZoomed ? 1 : 0.8 
          }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center"
          style={{
            left: mousePos.x - 350, // Center the 700px scope
            top: mousePos.y - 350,
            width: 700,
            height: 700,
          }}
        >
          {/* Circular Vignette */}
          <div className="absolute inset-0 bg-black backdrop-blur-[2px]" 
               style={{ 
                 maskImage: 'radial-gradient(circle, transparent 30%, black 45%)',
                 WebkitMaskImage: 'radial-gradient(circle, transparent 30%, black 45%)'
               }}
          />
          
          <div className="absolute inset-0 rounded-full border-[20px] border-black/80" />
          <div className="absolute inset-0 rounded-full border-2 border-primary/40 shadow-[inset_0_0_100px_rgba(0,0,0,0.9)]" />
          
          {/* Circular View Area */}
          <div className="absolute inset-0 rounded-full overflow-hidden">
            {/* Sniper Scope Glass */}
            <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
            
            {/* Crosshair Lines - Thick to Thin */}
            <div className="absolute top-1/2 left-0 w-full h-[3px] -translate-y-1/2 bg-black" />
            <div className="absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 bg-black" />
            <div className="absolute top-1/2 left-0 w-full h-[1px] -translate-y-1/2 bg-white/40" />
            <div className="absolute left-1/2 top-0 h-full w-[1px] -translate-x-1/2 bg-white/40" />
            
            {/* Center Dot */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-red-600 rounded-full shadow-[0_0_8px_red] z-20" />
            
            {/* Tactical Display */}
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-black/40 px-3 py-1 rounded border border-primary/20 backdrop-blur-sm">
              <span className="text-[10px] text-primary font-mono animate-pulse">
                AUTO-RANGE: 482m // 12.5x MAG
              </span>
            </div>
          </div>
          
          {/* Peripheral blur */}
          <div className="absolute inset-0 pointer-events-none rounded-full" 
               style={{ background: 'radial-gradient(circle, transparent 30%, black 100%)' }} 
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
