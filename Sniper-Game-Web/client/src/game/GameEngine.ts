import { GAME_CONSTANTS, MOBILE_SPEED_MULTIPLIER } from './constants';

function lighten(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}

export class Zombie {
  x: number;
  y: number;
  type: keyof typeof GAME_CONSTANTS.ZOMBIE_TYPES;
  hp: number;
  maxHp: number;
  speed: number;
  id: string;
  isDead: boolean = false;
  private walkFrame: number = 0;

  constructor(type: keyof typeof GAME_CONSTANTS.ZOMBIE_TYPES, startX: number, startY: number, difficultyMult: number) {
    const stats = GAME_CONSTANTS.ZOMBIE_TYPES[type];
    this.x = startX;
    this.y = startY - stats.height;
    this.type = type;
    this.maxHp = stats.hp * difficultyMult;
    this.hp = this.maxHp;
    this.speed = stats.speed * (1 + (difficultyMult - 1) * 0.2) * MOBILE_SPEED_MULTIPLIER;
    this.id = Math.random().toString(36).substr(2, 9);
  }

  update(deltaTime: number) {
    this.x += this.speed * (deltaTime / 16);
    this.walkFrame += deltaTime * 0.008;
  }

  draw(ctx: CanvasRenderingContext2D, _isZoomed: boolean, _viewOffset: { x: number, y: number }) {
    const stats = GAME_CONSTANTS.ZOMBIE_TYPES[this.type];
    const w = stats.width;
    const h = stats.height;
    const x = this.x;
    const y = this.y;
    const fur = stats.color;
    const lightFur = lighten(fur, 40);
    const darkFur = lighten(fur, -20);

    ctx.save();

    const legSwing = Math.sin(this.walkFrame) * 3;

    // Tail (behind body, on left side)
    const tailBaseX = x + w * 0.12;
    const tailBaseY = y + h * 0.48;
    ctx.strokeStyle = fur;
    ctx.lineWidth = Math.max(2, w * 0.18);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tailBaseX, tailBaseY);
    ctx.quadraticCurveTo(
      tailBaseX - w * 0.55,
      tailBaseY - h * 0.35,
      tailBaseX - w * 0.3,
      tailBaseY - h * 0.6
    );
    ctx.stroke();

    // Legs (animated)
    ctx.fillStyle = darkFur;
    const legW = Math.max(2, w * 0.14);
    const legH = h * 0.22;
    const legY = y + h * 0.62;
    const legPositions = [0.18, 0.38, 0.55, 0.75];
    legPositions.forEach((pos, i) => {
      const swing = i % 2 === 0 ? legSwing : -legSwing;
      ctx.fillRect(x + w * pos, legY + swing, legW, legH);
    });

    // Body
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(
      x + w * 0.5,
      y + h * 0.52,
      w * 0.48,
      h * 0.22,
      0, 0, Math.PI * 2
    );
    ctx.fill();

    // Neck connecting body to head
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(
      x + w * 0.78,
      y + h * 0.38,
      w * 0.18,
      h * 0.14,
      -0.3, 0, Math.PI * 2
    );
    ctx.fill();

    // Head
    const headCX = x + w * 0.78;
    const headCY = y + h * 0.27;
    const headR = w * 0.38;
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.arc(headCX, headCY, headR, 0, Math.PI * 2);
    ctx.fill();

    // Ears (two pointed triangles)
    ctx.fillStyle = fur;
    const earLX = headCX - headR * 0.38;
    const earRX = headCX + headR * 0.22;
    const earTopY = headCY - headR * 1.15;
    const earBaseY = headCY - headR * 0.55;

    ctx.beginPath();
    ctx.moveTo(earLX - headR * 0.28, earBaseY);
    ctx.lineTo(earLX, earTopY);
    ctx.lineTo(earLX + headR * 0.28, earBaseY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(earRX - headR * 0.2, earBaseY);
    ctx.lineTo(earRX + headR * 0.05, earTopY);
    ctx.lineTo(earRX + headR * 0.3, earBaseY);
    ctx.closePath();
    ctx.fill();

    // Inner ear (pink)
    ctx.fillStyle = 'rgba(220,120,140,0.7)';
    ctx.beginPath();
    ctx.moveTo(earLX - headR * 0.15, earBaseY + 2);
    ctx.lineTo(earLX, earTopY + headR * 0.3);
    ctx.lineTo(earLX + headR * 0.15, earBaseY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(earRX - headR * 0.1, earBaseY + 2);
    ctx.lineTo(earRX + headR * 0.05, earTopY + headR * 0.3);
    ctx.lineTo(earRX + headR * 0.2, earBaseY + 2);
    ctx.closePath();
    ctx.fill();

    // Snout (muzzle)
    ctx.fillStyle = lightFur;
    ctx.beginPath();
    ctx.ellipse(
      headCX + headR * 0.62,
      headCY + headR * 0.18,
      headR * 0.44,
      headR * 0.3,
      0.2, 0, Math.PI * 2
    );
    ctx.fill();

    // Nose
    ctx.fillStyle = '#1a0a0a';
    ctx.beginPath();
    ctx.ellipse(
      headCX + headR * 0.98,
      headCY + headR * 0.1,
      headR * 0.12,
      headR * 0.09,
      0, 0, Math.PI * 2
    );
    ctx.fill();

    // Eyes (amber glow)
    ctx.fillStyle = '#FFB800';
    ctx.shadowColor = '#FFB800';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.arc(headCX + headR * 0.28, headCY - headR * 0.08, Math.max(1.5, headR * 0.16), 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Pupil
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(headCX + headR * 0.31, headCY - headR * 0.08, Math.max(0.8, headR * 0.08), 0, Math.PI * 2);
    ctx.fill();

    // HP Bar
    const hpPercent = this.hp / this.maxHp;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x, y - 12, w, 4);
    ctx.fillStyle = hpPercent > 0.5 ? '#00ff88' : hpPercent > 0.25 ? '#ffcc00' : '#ff3300';
    ctx.fillRect(x, y - 12, w * hpPercent, 4);

    ctx.restore();
  }

  checkHit(x: number, y: number): { hit: boolean, headshot: boolean, damage: number } | null {
    const stats = GAME_CONSTANTS.ZOMBIE_TYPES[this.type];

    if (x >= this.x && x <= this.x + stats.width && y >= this.y && y <= this.y + stats.height) {
      const isHeadshot = y <= this.y + (stats.height * stats.headRatio);
      return { hit: true, headshot: isHeadshot, damage: 0 };
    }
    return null;
  }
}

export class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;

  constructor(x: number, y: number, color: string) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 5 + 2;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = 1.0;
    this.color = color;
    this.size = Math.random() * 3 + 2;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.2;
    this.life -= 0.05;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }
}

export class TextParticle {
  x: number;
  y: number;
  vy: number;
  life: number;
  text: string;
  color: string;
  fontSize: number;

  constructor(x: number, y: number, text: string, color: string, fontSize = 14) {
    this.x = x;
    this.y = y;
    this.vy = -1.8;
    this.life = 1.0;
    this.text = text;
    this.color = color;
    this.fontSize = fontSize;
  }

  update() {
    this.y += this.vy;
    this.vy *= 0.97;
    this.life -= 0.022;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.life * 2);
    ctx.font = `bold ${this.fontSize}px monospace`;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 8;
    ctx.textAlign = 'center';
    ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }
}
