export const EFFECTS=['Petals','Fireflies','Floating Lanterns','Butterflies','Aurora Sky','Heart Rain','Golden Sun Rays','Rainbow','Fireworks','Princess Aura','Magical Mist','Shooting Stars','Magical Bubbles'];
export const DEFAULT_EFFECTS=EFFECTS.filter(x=>x!=='Fireworks');
export const INTENSITIES=['Low','Medium','High','Ultra'];
export const PRESETS={'Cherry Blossom':['Petals','Butterflies','Golden Sun Rays','Princess Aura','Fireflies'],'Romantic Night':['Fireflies','Floating Lanterns','Aurora Sky','Heart Rain'],'Dream Fantasy':['Magical Mist','Aurora Sky','Magical Bubbles','Shooting Stars'],'Celebration':['Fireworks','Rainbow','Princess Aura','Magical Bubbles']};
export function normalizeEffects(v){return Array.isArray(v)?EFFECTS.filter(x=>v.includes(x)):[...DEFAULT_EFFECTS];}
export function particleBudget(intensity,quality){return Math.floor(({Low:24,Medium:48,High:80,Ultra:128}[intensity]||128)*({low:.35,medium:.65,high:1}[quality]||.65));}
