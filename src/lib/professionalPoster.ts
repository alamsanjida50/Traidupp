export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;
export const TITLE_LIMIT = 40;
export type PosterVersion = "cream" | "ink";
export interface PosterPhoto { image: CanvasImageSource; width: number; height: number }
export interface PosterOptions {
  title: string;
  version: PosterVersion;
  photo: PosterPhoto | null;
  zoom: number;
  offset: { x: number; y: number };
}
export const PHOTO_FRAME = { x: 72, y: 470, width: 600, height: 630 };

export async function loadPosterFonts() {
  await Promise.all([
    '400 120px "Instrument Serif"', 'italic 400 120px "Instrument Serif"',
    '400 24px "DM Sans"', '500 32px "DM Sans"', '700 28px "DM Sans"',
    '200 40px "Manrope"', '800 40px "Manrope"',
  ].map(font => document.fonts.load(font)));
}

export function clampPhotoOffset(photo: PosterPhoto, zoom: number, offset: { x: number; y: number }) {
  const scale = Math.max(PHOTO_FRAME.width / photo.width, PHOTO_FRAME.height / photo.height) * zoom;
  const maxX = (photo.width * scale - PHOTO_FRAME.width) / 2;
  const maxY = (photo.height * scale - PHOTO_FRAME.height) / 2;
  return { x: Math.max(-maxX, Math.min(maxX, offset.x)), y: Math.max(-maxY, Math.min(maxY, offset.y)) };
}

const rounded = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string) => {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
};
const font = (ctx: CanvasRenderingContext2D, size: number, family: string, weight = 400, italic = false) => {
  ctx.font = `${italic ? "italic " : ""}${weight} ${size}px "${family}"`;
};
function tracked(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  for (const letter of text) { ctx.fillText(letter, x, y); x += ctx.measureText(letter).width + spacing; }
}
function trackedWidth(ctx: CanvasRenderingContext2D, text: string, spacing: number) {
  return ctx.measureText(text).width + (text.length - 1) * spacing;
}
function lines(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const result: string[] = []; let current = "";
  for (const word of text.split(" ")) {
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > width) { result.push(current); current = word; }
    else current = next;
  }
  if (current) result.push(current);
  return result;
}

export function drawProfessionalPoster(canvas: HTMLCanvasElement, options: PosterOptions) {
  const ctx = canvas.getContext("2d"); if (!ctx) return;
  ctx.save(); ctx.setTransform(canvas.width / POSTER_WIDTH, 0, 0, canvas.height / POSTER_HEIGHT, 0, 0);
  ctx.textBaseline = "top"; ctx.textAlign = "left";
  const ink = options.version === "ink";
  // Poster palette is deliberately independent of the host site's theme.
  const cream = "#F0EBE1", dark = "#1C1C18", lime = "#D4F53C", deep = "#3D4A00";
  const headline = ink ? cream : dark, body = ink ? cream : "#2E2E28";
  ctx.fillStyle = ink ? dark : cream; ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = headline; font(ctx, 40, "Manrope", 200); ctx.fillText("Swiss", 72, 64);
  font(ctx, 40, "Manrope", 800); ctx.fillText("{ai}", 72, 103);
  const aiWidth = ctx.measureText("{ai}").width;
  font(ctx, 40, "Manrope", 200); ctx.fillText("Weeks", 72 + aiWidth, 103);
  font(ctx, 17, "DM Sans", 700);
  const tag = "AI READY PROFESSIONALS", tagWidth = trackedWidth(ctx, tag, 1.7) + 40;
  rounded(ctx, 1008 - tagWidth, 70, tagWidth, 44, 22, lime);
  ctx.fillStyle = deep; tracked(ctx, tag, 1028 - tagWidth, 82, 1.7);
  font(ctx, 120, "Instrument Serif"); ctx.fillStyle = headline; ctx.fillText("I build AI agents", 72, 196);
  let headingSize = 120;
  font(ctx, headingSize, "Instrument Serif", 400, true);
  while (ctx.measureText("for my own workflow.").width > 936 && headingSize > 100) font(ctx, --headingSize, "Instrument Serif", 400, true);
  ctx.fillStyle = ink ? lime : "#6B6760"; ctx.fillText("for my own workflow.", 72, 316);
  rounded(ctx, 96, 494, 600, 630, 48, lime);
  ctx.save(); ctx.beginPath(); ctx.roundRect(72, 470, 600, 630, 48); ctx.clip();
  if (options.photo) {
    const p = options.photo, scale = Math.max(600 / p.width, 630 / p.height) * options.zoom;
    const offset = clampPhotoOffset(p, options.zoom, options.offset);
    ctx.drawImage(p.image, 72 + (600 - p.width * scale) / 2 + offset.x, 470 + (630 - p.height * scale) / 2 + offset.y, p.width * scale, p.height * scale);
  } else {
    ctx.fillStyle = ink ? "#2E2E28" : "#DDD6C6"; ctx.fillRect(72, 470, 600, 630);
    ctx.fillStyle = ink ? "#4A4A42" : "#C4BCA9";
    ctx.beginPath(); ctx.arc(372, 640, 92, 0, Math.PI * 2); ctx.fill();
    rounded(ctx, 192, 776, 360, 410, 170, ink ? "#4A4A42" : "#C4BCA9");
    font(ctx, 20, "DM Sans", 500); ctx.fillStyle = ink ? "#A8A89A" : "#5E5A52";
    const labelWidth = trackedWidth(ctx, "YOUR PHOTO", 2); tracked(ctx, "YOUR PHOTO", 372 - labelWidth / 2, 506, 2);
  }
  ctx.restore();
  const title = options.title.trim().slice(0, TITLE_LIMIT) || "Your job title";
  let titleSize = 28; font(ctx, titleSize, "DM Sans", 700);
  while (ctx.measureText(title).width + 64 > 540 && titleSize > 20) font(ctx, --titleSize, "DM Sans", 700);
  const titleWidth = Math.min(476, ctx.measureText(title).width);
  rounded(ctx, 104, 1050, titleWidth + 64, 64, 32, ink ? cream : dark);
  ctx.fillStyle = ink ? dark : lime; ctx.fillText(title, 136, 1050 + (64 - titleSize) / 2 - 2, 476);
  font(ctx, 32, "DM Sans", 500); ctx.fillStyle = body;
  lines(ctx, "Applied generative AI for business productivity.", 272).forEach((line, i) => ctx.fillText(line, 736, 470 + i * 41.6));
  font(ctx, 52, "Instrument Serif"); const workshopLines = lines(ctx, "Stop Drowning In Your Admin", 272);
  font(ctx, 24, "DM Sans", 500); const dateLines = lines(ctx, "Sunday 11 October 2026", 272);
  const blockHeight = 18 + 14 + workshopLines.length * 54.08 + 14 + dateLines.length * 31.2;
  let y = 1100 - blockHeight;
  font(ctx, 18, "DM Sans", 700); ctx.fillStyle = ink ? lime : "#6B6760"; tracked(ctx, "WORKSHOP", 736, y, 2.16); y += 32;
  font(ctx, 52, "Instrument Serif"); ctx.fillStyle = headline;
  workshopLines.forEach(line => { ctx.fillText(line, 736, y); y += 54.08; }); y += 14;
  font(ctx, 24, "DM Sans", 500); ctx.fillStyle = body;
  dateLines.forEach(line => { ctx.fillText(line, 736, y); y += 31.2; });
  ctx.fillStyle = ink ? lime : dark; ctx.fillRect(0, 1160, 1080, 190);
  rounded(ctx, 72, 1217, 76, 76, 18, ink ? dark : lime);
  ctx.strokeStyle = ink ? lime : dark; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(110, 1275); ctx.lineTo(110, 1237); ctx.moveTo(94, 1253); ctx.lineTo(110, 1237); ctx.lineTo(126, 1253); ctx.stroke();
  ctx.fillStyle = ink ? dark : cream; font(ctx, 64, "Instrument Serif"); ctx.fillText("Traidupp", 168, 1219);
  font(ctx, 20, "DM Sans", ink ? 700 : 500); const location = "GENEVA, SWITZERLAND";
  ctx.fillStyle = ink ? deep : lime; tracked(ctx, location, 1008 - trackedWidth(ctx, location, 1.6), 1225, 1.6);
  font(ctx, 24, "DM Sans", 500); ctx.fillStyle = ink ? dark : cream; ctx.textAlign = "right";
  ctx.fillText("traidupp.com/ai-ready-professionals", 1008, 1257);
  ctx.restore();
}
