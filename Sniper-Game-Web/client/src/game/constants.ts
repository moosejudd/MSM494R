const isMobile = typeof window !== 'undefined' && (window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));

export const MOBILE_SPEED_MULTIPLIER = isMobile ? 0.5 : 1;

export const GAME_CONSTANTS = {
  ZOMBIE_TYPES: {
    WALKER: { speed: 1.5, hp: 100, score: 10, coins: 5, color: '#7A8C7A', width: 28, height: 52, headRatio: 0.28 },
    RUNNER: { speed: 3.5, hp: 60, score: 25, coins: 15, color: '#B8864E', width: 22, height: 44, headRatio: 0.28 },
    TANK: { speed: 0.8, hp: 300, score: 50, coins: 50, color: '#4A4A5A', width: 42, height: 68, headRatio: 0.25 },
  },
  WEAPON: {
    BASE_DAMAGE: 100,
    HEADSHOT_MULTIPLIER: 2.5,
    RELOAD_TIME: 2000, // ms
    MAG_SIZE: 5,
  },
  UPGRADES: {
    RELOAD: { basePrice: 25, scale: 1.2 },
    AMMO: { basePrice: 30, scale: 1.3 },
    DAMAGE: { basePrice: 40, scale: 1.4 },
  },
  WAVE: {
    SPAWN_INTERVAL_BASE: 2000,
    DIFFICULTY_MULTIPLIER: 0.9,
  },
  VIEWPORT: {
    WIDTH: 1200,
    HEIGHT: 800,
  }
};

export type GameState = 'MENU' | 'PLAYING' | 'RELOADING' | 'SHOP' | 'GAMEOVER';
