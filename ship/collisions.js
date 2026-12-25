export const blocked=(a,b)=>((Math.abs(a)<1.65&&(Math.abs(b+3.85)<.24||Math.abs(b+6.15)<.24))||(Math.abs(a+1.46)<.23&&b<-3.65&&b>-6.35)||(Math.abs(a-1.46)<.23&&b<-3.65&&b>-6.35&&Math.abs(b+5)>.43)||(Math.abs(a)<.43&&Math.abs(b+5.35)<.42)||(Math.abs(a+.9)<.48&&Math.abs(b+5.5)<.37)||(Math.abs(Math.abs(a)-2.7)<.7&&Math.abs(b+2)<.7));

// Conservative inset of the quadratic bow outline, in ship-local coordinates.
export function deckHalfWidth(z){if(z>=-6.9)return 3.45;const depth=Math.max(0,Math.min(3.5,-z-6.9));const t=(5.2-Math.sqrt(Math.max(0,27.04-6.8*depth)))/3.4;return Math.max(0,4-2*t-2*t*t-.45);}
export function onDeck(x,z){return z>=-10&&z<=6.4&&Math.abs(x)<=deckHalfWidth(z);}
