## Packages
pixi.js | High-performance 2D rendering for the game canvas (optional, but vanilla canvas is fine too. Using vanilla as per notes)
howler | Better audio management for game SFX
framer-motion | Smooth UI transitions for overlays and shop
lucide-react | Tactical icons for the HUD
clsx | Class name utility (usually included, but good to ensure)
tailwind-merge | Class merging (usually included)

## Notes
The game logic will primarily live in a custom hook `useGameLoop` or a class `GameEngine` that manages the canvas.
We need a robust state management for the game (Ammo, Health, Score, Wave).
The `GameCanvas` component will need to handle mouse events for aiming and shooting.
Audio assets will be synthesized or simple placeholders if files aren't provided.
