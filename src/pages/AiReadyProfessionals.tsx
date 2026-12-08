import { useEffect, useRef, useState } from "react";
import { Upload, Download, Copy, Check, Minus, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { clampPhotoOffset, drawProfessionalPoster, loadPosterFonts, PHOTO_FRAME, POSTER_HEIGHT, POSTER_WIDTH, TITLE_LIMIT, type PosterPhoto, type PosterVersion } from "@/lib/professionalPoster";

const initialCaption = `On Sunday 11 October I joined the Stop Drowning In Your Admin workshop with AI Ready Professionals in Geneva and built my own AI agent on Claude.

[One line on what your agent does for you.]

I can now build productivity agents for my own workflow and keep training my AI to think the way I do.

Thank you to Sanjida Alam and the Traidupp team.

#AIReadyProfessionals #Traidupp #Claude`;

const styles = `
.arp-page { --cream:var(--arp-cream); --ink:var(--arp-ink); --lime:var(--arp-lime); --muted-color:var(--arp-muted); background:var(--cream); color:var(--ink); font-family:var(--font-body); min-height:100vh; }
.arp-page h1,.arp-page h2 { letter-spacing:0; }
.arp-page nav { background:var(--cream); border-color:var(--arp-border); }
.arp-page nav .text-cream { color:var(--ink); }
.arp-page nav button { border-radius:999px; background:var(--ink); color:var(--cream); min-height:44px; }
.arp-page nav span.bg-red-accent,.arp-page footer span.bg-red-accent { background:var(--lime); }
.arp-page nav .font-mono-label,.arp-page footer .font-mono-label { font-family:var(--font-body); }
.arp-page footer { border-color:var(--arp-border); }
.arp-page footer span,.arp-page footer p { color:var(--muted-color); }
.arp-inner { max-width:1104px; margin:0 auto; padding:0 24px; }
.arp-hero { padding-top:128px; padding-bottom:56px; }
.arp-tag { display:inline-flex; border-radius:999px; background:var(--lime); color:var(--arp-deep); font-size:11px; font-weight:700; padding:7px 14px; letter-spacing:1px; }
 .arp-hero h1 { font-size:56px; line-height:1.1; margin:24px 0 18px; max-width:760px; }
 .arp-hero h1 em { display:block; color:var(--muted-color); text-wrap:balance; }
.arp-hero p { color:var(--muted-color); max-width:460px; font-size:17px; margin-bottom:24px; }
.arp-page .arp-button { border-radius:999px; min-height:48px; padding:12px 24px; height:auto; white-space:normal; line-height:1.4; background:var(--ink); color:var(--cream); }
.arp-page .arp-button:hover { background:var(--ink); opacity:.85; }
.arp-page .arp-outline { background:transparent; color:var(--ink); border:1px solid var(--arp-border); }
.arp-page .arp-outline:hover { background:var(--lime); color:var(--ink); opacity:1; }
.arp-generator { display:grid; grid-template-columns:1fr 1fr; gap:64px; padding-top:36px; padding-bottom:64px; border-top:1px solid var(--arp-border); scroll-margin-top:80px; }
.arp-preview { grid-column:2; grid-row:1; width:100%; align-self:start; }
.arp-canvas { width:100%; aspect-ratio:4/5; display:block; border-radius:16px; box-shadow:var(--arp-shadow); touch-action:none; }
.arp-canvas[data-photo=true] { cursor:grab; }
.arp-canvas[data-photo=true]:active { cursor:grabbing; }
.arp-canvas:focus-visible { outline:2px solid var(--ink); outline-offset:5px; }
.arp-controls { grid-column:1; grid-row:1; padding-top:4px; }
.arp-controls h2,.arp-caption h2 { font-size:36px; line-height:1.15; margin-bottom:28px; }
.arp-field { margin-bottom:28px; }
.arp-label { display:block; font-size:14px; font-weight:500; margin-bottom:10px; }
.arp-input,.arp-textarea { width:100%; border:1px solid var(--arp-border); border-radius:8px; background:var(--cream); color:var(--ink); padding:14px 16px; font-size:16px; font-family:var(--font-body); }
.arp-input { height:52px; }
.arp-textarea { min-height:260px; resize:vertical; line-height:1.65; margin-bottom:16px; }
.arp-note { color:var(--muted-color); font-size:12px; line-height:1.6; margin-top:10px; }
.arp-zoom { display:flex; align-items:center; gap:14px; min-height:44px; margin-top:18px; }
.arp-zoom input { width:100%; height:44px; accent-color:var(--ink); }
.arp-versions { display:flex; gap:10px; }
.arp-page .arp-version { min-width:116px; background:transparent; color:var(--ink); border:1px solid var(--arp-border); }
.arp-page .arp-version:hover { background:var(--lime); color:var(--ink); opacity:1; }
.arp-page .arp-version[aria-pressed=true] { background:var(--ink); color:var(--cream); border-color:var(--ink); opacity:1; }
.arp-swatch { width:16px; height:16px; border-radius:50%; border:1px solid var(--arp-border); background:var(--cream); }
.arp-swatch-ink { background:var(--ink); }
.arp-status { min-height:20px; color:var(--muted-color); font-size:13px; margin-top:10px; }
.arp-caption { padding-top:48px; padding-bottom:48px; border-top:1px solid var(--arp-border); }
.arp-caption-inner { max-width:720px; }
.arp-steps { padding-top:32px; padding-bottom:48px; border-top:1px solid var(--arp-border); }
.arp-steps h2 { font-size:28px; margin-bottom:24px; }
.arp-steps ol { display:grid; grid-template-columns:repeat(4,1fr); gap:24px; list-style:none; padding:0; }
.arp-steps li { display:flex; align-items:start; gap:12px; font-size:14px; }
.arp-number { display:flex; justify-content:center; align-items:center; width:28px; height:28px; flex-shrink:0; background:var(--lime); color:var(--arp-deep); border-radius:50%; font-size:12px; font-weight:700; }
@media(max-width:767px) { .arp-inner { padding:0 20px; } .arp-hero { padding-top:108px; padding-bottom:40px; } .arp-hero h1 { font-size:40px; } .arp-hero p { font-size:16px; } .arp-generator { grid-template-columns:1fr; gap:32px; padding-top:28px; padding-bottom:40px; } .arp-preview { grid-column:1; grid-row:1; max-width:480px; justify-self:center; } .arp-controls { grid-column:1; grid-row:2; } .arp-controls h2,.arp-caption h2 { font-size:32px; } .arp-steps ol { grid-template-columns:1fr 1fr; gap:24px 16px; } .arp-textarea { min-height:350px; } }
`;

export default function AiReadyProfessionals() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const generatorRef = useRef<HTMLElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<PosterPhoto | null>(null);
  const uploadSequence = useRef(0);
  const drag = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  const [photo, setPhoto] = useState<PosterPhoto | null>(null);
  const [title, setTitle] = useState("");
  const [version, setVersion] = useState<PosterVersion>("cream");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [caption, setCaption] = useState(initialCaption);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [displaySize, setDisplaySize] = useState(POSTER_WIDTH);

  useEffect(() => {
    const robots = document.createElement("meta"); robots.name = "robots"; robots.content = "noindex";
    document.head.appendChild(robots);
    // Keep the shared asset; provide a local drawing if its preview URL is unavailable.
    const navIcon = document.querySelector<HTMLImageElement>(".arp-page nav img");
    const fallbackIcon = () => {
      if (!navIcon) return;
      const iconCanvas = document.createElement("canvas"); iconCanvas.width = 76; iconCanvas.height = 76;
      const ctx = iconCanvas.getContext("2d"); if (!ctx) return;
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--arp-lime").trim();
      ctx.beginPath(); ctx.roundRect(0, 0, 76, 76, 18); ctx.fill();
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--arp-ink").trim();
      ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(38, 58); ctx.lineTo(38, 20); ctx.moveTo(22, 36); ctx.lineTo(38, 20); ctx.lineTo(54, 36); ctx.stroke();
      navIcon.src = iconCanvas.toDataURL();
    };
    navIcon?.addEventListener("error", fallbackIcon, { once: true });
    if (navIcon?.complete && navIcon.naturalWidth === 0) fallbackIcon();
    let active = true;
    loadPosterFonts().then(() => { if (active) setFontsReady(true); }).catch(() => { if (active) setStatus("Fonts could not load. Please refresh before downloading."); });
    return () => { active = false; robots.remove(); navIcon?.removeEventListener("error", fallbackIcon); uploadSequence.current++; clearTimeout(copyTimer.current); const image = photoRef.current?.image; if (image instanceof ImageBitmap) image.close(); };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setDisplaySize(Math.max(1, Math.round(entry.contentRect.width * (window.devicePixelRatio || 1))));
    });
    observer.observe(canvas); return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas || !fontsReady) return;
    canvas.width = displaySize; canvas.height = Math.round(displaySize * POSTER_HEIGHT / POSTER_WIDTH);
    drawProfessionalPoster(canvas, { title, version, photo, zoom, offset });
  }, [title, version, photo, zoom, offset, fontsReady, displaySize]);

  async function upload(file?: File) {
    if (!file) return;
    const sequence = ++uploadSequence.current;
    setStatus("");
    const isHeic = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
    try {
      let next: PosterPhoto | null = null;
      if (typeof createImageBitmap === "function") {
        for (const options of [{ imageOrientation: "from-image" } as ImageBitmapOptions, undefined]) {
          try {
            const image = options ? await createImageBitmap(file, options) : await createImageBitmap(file);
            if (image.width && image.height) { next = { image, width: image.width, height: image.height }; break; }
          } catch { /* try the next decoding path */ }
        }
      }
      if (!next) {
        const url = URL.createObjectURL(file);
        try {
          const image = await new Promise<HTMLImageElement>((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = url; });
          if (image.naturalWidth) next = { image, width: image.naturalWidth, height: image.naturalHeight };
        } catch { /* unsupported */ }
      }
      if (!next) { setStatus(isHeic ? "This iPhone photo format could not be opened in this browser. Take a screenshot of the photo and upload the screenshot instead." : "This photo could not be opened. Please choose a JPG or PNG image."); return; }
      if (sequence !== uploadSequence.current) { if (next.image instanceof ImageBitmap) next.image.close(); return; }
      const previous = photoRef.current?.image; if (previous instanceof ImageBitmap) previous.close();
      photoRef.current = next; setPhoto(next); setZoom(1); setOffset({ x: 0, y: 0 });
    } catch { setStatus("This photo could not be opened. Please choose a JPG, PNG or another supported image."); }
  }

  function reposition(next: { x: number; y: number }) { if (photo) setOffset(clampPhotoOffset(photo, zoom, next)); }

  async function download() {
    setBusy(true); setStatus("");
    try {
      await loadPosterFonts();
      const canvas = document.createElement("canvas"); canvas.width = POSTER_WIDTH; canvas.height = POSTER_HEIGHT;
      drawProfessionalPoster(canvas, { title, version, photo, zoom, offset });
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error("Export failed")), "image/png"));
      const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "ai-agent-builder-poster.png";
      document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch { setStatus("The poster could not be downloaded. Please try again."); }
    finally { setBusy(false); }
  }

  async function copyCaption() {
    try { await navigator.clipboard.writeText(caption); setCopied(true); clearTimeout(copyTimer.current); copyTimer.current = setTimeout(() => setCopied(false), 2000); }
    catch { setStatus("Copy is unavailable. Select the caption and copy it from the text box."); }
  }

  return <div className="arp-page">
    <style>{styles}</style>
    <Navbar />
    <main className="arp-inner">
      <section className="arp-hero">
        <span className="arp-tag">AI READY PROFESSIONALS</span>
        <h1>Congratulations.<em>You’re a few steps closer to being an AI pro.</em></h1>
        <p>Keep going, and share what you’re building.</p>
        <Button className="arp-button" onClick={() => generatorRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })}>Make my poster</Button>
      </section>

      <section ref={generatorRef} id="poster-generator" className="arp-generator" aria-label="Poster generator">
        <div className="arp-preview">
          <canvas ref={canvasRef} className="arp-canvas" width={POSTER_WIDTH} height={POSTER_HEIGHT} data-photo={Boolean(photo)} tabIndex={photo ? 0 : -1} aria-label="Your poster preview. When a photo is added, use arrow keys to position it."
            onPointerDown={event => {
              if (!photo) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const x = (event.clientX - rect.left) * POSTER_WIDTH / rect.width, y = (event.clientY - rect.top) * POSTER_HEIGHT / rect.height;
              if (x < PHOTO_FRAME.x || x > PHOTO_FRAME.x + PHOTO_FRAME.width || y < PHOTO_FRAME.y || y > PHOTO_FRAME.y + PHOTO_FRAME.height) return;
              event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX, y: event.clientY, offsetX: offset.x, offsetY: offset.y };
            }}
            onPointerMove={event => { if (!drag.current) return; const ratio = POSTER_WIDTH / event.currentTarget.getBoundingClientRect().width; reposition({ x: drag.current.offsetX + (event.clientX - drag.current.x) * ratio, y: drag.current.offsetY + (event.clientY - drag.current.y) * ratio }); }}
            onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}
            onKeyDown={event => { const step = event.shiftKey ? 40 : 10; const moves: Record<string, { x: number; y: number }> = { ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 }, ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step } }; const move = moves[event.key]; if (move && photo) { event.preventDefault(); reposition({ x: offset.x + move.x, y: offset.y + move.y }); } }}
          >Your personalised AI agent builder poster.</canvas>
        </div>
        <div className="arp-controls">
          <h2>Make it yours.</h2>
          <div className="arp-field">
            <label className="arp-label" htmlFor="poster-photo">Your photo</label>
            <label htmlFor="poster-photo" className="arp-button arp-outline inline-flex cursor-pointer items-center justify-center gap-2" style={{ position: "relative" }}>
              <input ref={uploadRef} id="poster-photo" type="file" accept="image/*" className="sr-only" onChange={event => { const file = event.target.files?.[0]; void upload(file).finally(() => { event.target.value = ""; }); }} />
              <Upload aria-hidden="true" size={16} />Upload your photo
            </label>
            <label className="arp-label mt-5" htmlFor="poster-zoom">Photo zoom</label>
            <div className="arp-zoom"><Minus size={16} aria-hidden="true" /><input id="poster-zoom" type="range" min="1" max="3" step="0.01" value={zoom} disabled={!photo} onChange={event => { const next = Number(event.target.value); setZoom(next); if (photo) setOffset(clampPhotoOffset(photo, next, offset)); }} /><Plus size={16} aria-hidden="true" /></div>
            <p className="arp-note">Drag the photo to position your face.</p>
          </div>
          <div className="arp-field"><label className="arp-label" htmlFor="poster-title">Your job title</label><input id="poster-title" className="arp-input" value={title} maxLength={TITLE_LIMIT} placeholder="Operations Lead" onChange={event => setTitle(event.target.value)} /></div>
          <fieldset className="arp-field"><legend className="arp-label">Version</legend><div className="arp-versions">{(["cream", "ink"] as const).map(value => <Button key={value} className="arp-button arp-version" aria-pressed={version === value} onClick={() => setVersion(value)}><span className={`arp-swatch ${value === "ink" ? "arp-swatch-ink" : ""}`} aria-hidden="true" />{value === "cream" ? "Cream" : "Ink"}</Button>)}</div></fieldset>
          <Button className="arp-button w-full" disabled={busy || !fontsReady} onClick={() => void download()}><Download aria-hidden="true" />{busy ? "Preparing poster" : "Download poster (PNG)"}</Button>
          <p className="arp-note">Your photo stays on your device. Nothing is uploaded.</p>
          <p className="arp-status" role="status">{status}</p>
        </div>
      </section>
      <section className="arp-caption"><div className="arp-caption-inner"><h2>Your LinkedIn caption</h2><label className="sr-only" htmlFor="linkedin-caption">Your LinkedIn caption</label><textarea id="linkedin-caption" className="arp-textarea" value={caption} onChange={event => setCaption(event.target.value)} /><Button className="arp-button" onClick={() => void copyCaption()}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied ? "Copied" : "Copy caption"}</Button><span role="status" className="sr-only">{copied ? "Caption copied" : ""}</span></div></section>
      <section className="arp-steps"><h2>How it works</h2><ol>{["Upload your photo.", "Add your job title.", "Pick Cream or Ink.", "Download and post on LinkedIn."].map((step, i) => <li key={step}><span className="arp-number">{i + 1}</span><span>{step}</span></li>)}</ol></section>
    </main>
    <Footer />
  </div>;
}
