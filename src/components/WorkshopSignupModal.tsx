import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";

const SIZES = ["Just me", "2 to 10", "11 to 50", "51 to 250", "More than 250"];
const DAILY_TASKS = [
  "Reply to emails", "Schedule meetings", "Take meeting notes", "Chase follow-ups", "Look for events",
  "Approve events", "Track progress", "Write reports", "Update spreadsheets or CRM",
  "Research people or companies", "Draft proposals", "Summarise documents", "Post on social media",
  "Process invoices or expenses", "Read industry news",
];
const PERSONAL_TOOLS = ["ChatGPT", "Claude", "Microsoft Copilot", "Gemini", "Mistral Le Chat", "Perplexity", "Other", "None"];
const WORK_TOOLS = ["ChatGPT", "Claude", "Microsoft Copilot", "Gemini", "Mistral Le Chat", "Perplexity", "Other", "None yet"];
const TOPIC_GROUPS: { group: string; items: [string, string][] }[] = [
  {
    group: "Your AI chief of staff",
    items: [
      ["Stop drowning in your inbox", "Sort and prioritise your email and calendar"],
      ["Widen your reach", "An agent that finds events worth your time"],
      ["Never walk into a meeting blind", "Meeting prep and draft follow-ups"],
      ["Time to stop AI slop", "Train AI to write the way you do"],
      ["What did I even get done this week?", "Daily and weekly recaps, plus a news brief"],
    ],
  },
  {
    group: "Going further",
    items: [
      ["Build your second brain", "An independent knowledge base"],
      ["How to build an effective skill", "Instructions and guardrails it follows each time"],
      ["Build your financial assistant", "Read your purchases, find alternatives by comparing prices"],
      ["Your daily assistant that does things", "Meeting notes into emails and proposals"],
      ["Monday morning, already done", "A weekly review that runs without being asked"],
    ],
  },
];
const LANGUAGES = ["English", "French", "Either"];

const CSS = `
.wi{--volt:#D4F53C;--ink:#1C1C18;--cream:#F0EBE1;--muted:#66665B;--line:#DAD4C8;--deep:#3D4A00;--paper:#FBF9F5;--err:#A3261B;background:var(--paper);color:var(--ink);font:16px/1.55 "Instrument Sans",system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;padding:40px 20px 48px}
.wi *{box-sizing:border-box}
.wi .brand{font:28px/1.1 "Instrument Serif",Georgia,serif;display:inline-block;border-bottom:5px solid var(--volt);padding-bottom:3px}
.wi h1{font:400 clamp(32px,7vw,48px)/1.05 "Instrument Serif",Georgia,serif;margin:36px 0 16px}
.wi h1 em{background:linear-gradient(transparent 62%,var(--volt) 62%);font-style:italic}
.wi p{margin:0 0 12px}
.wi .facts{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0;list-style:none;padding:0}
.wi .facts li{background:var(--cream);border-radius:99px;padding:5px 13px;font-size:14px;font-weight:500}
.wi .note{color:var(--muted);font-size:14px;margin-top:12px}
.wi .note a{color:inherit;text-decoration:underline}
.wi fieldset{border:0;min-width:0;margin:0;padding:0}
.wi .q{margin-top:34px}
.wi .q>label:not(.topic):not(.hint),.wi legend{display:block;font-weight:600;margin-bottom:8px;padding:0}
.wi .hint{display:block;color:var(--muted);font-weight:400;font-size:14px}
.wi input[type=text],.wi input[type=email],.wi textarea{width:100%;font:inherit;color:inherit;background:#fff;border:1px solid var(--line);border-radius:8px;padding:12px 14px}
.wi textarea{min-height:96px;resize:vertical}
.wi input:focus-visible,.wi textarea:focus-visible,.wi button:focus-visible{outline:2px solid var(--deep);outline-offset:2px}
.wi .chips{display:flex;flex-wrap:wrap;gap:8px}
.wi .chip,.wi .topic,.wi .consent{cursor:pointer}
.wi .chip{position:relative}
.wi .chip input{position:absolute;opacity:0;width:1px;height:1px}
.wi .chip span{display:block;background:#fff;border:1px solid var(--line);border-radius:8px;padding:9px 14px}
.wi .chip input:checked+span{background:var(--volt);border-color:var(--ink)}
.wi .chip input:focus-visible+span{outline:2px solid var(--deep);outline-offset:2px}
.wi .group{font-size:13px;color:var(--muted);margin:14px 0 8px;font-weight:600}
.wi .topic,.wi .consent{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--line);border-radius:8px;padding:12px 14px;margin-bottom:8px}
.wi .topic:has(:checked){border-color:var(--ink);box-shadow:inset 4px 0 0 var(--volt)}
.wi .topic input,.wi .consent input{width:18px;height:18px;margin-top:3px;accent-color:var(--ink);flex:0 0 auto}
.wi .topic b{display:block;font-weight:600}
.wi .topic small{display:block;color:var(--muted);font-size:14px}
.wi .consent{margin-top:34px}
.wi .submit{display:inline-block;margin-top:24px;font:600 16px "Instrument Sans",system-ui,sans-serif;background:var(--volt);color:var(--ink);border:1px solid var(--ink);border-radius:8px;padding:14px 28px;cursor:pointer}
.wi .submit:disabled{opacity:.6;cursor:wait}
.wi .error{color:var(--err);font-weight:500;margin-top:16px}
.wi .done h2{font:400 40px/1.1 "Instrument Serif",Georgia,serif;margin:40px 0 12px}
.wi .trap{position:absolute;left:-9999px}
`;

interface Props { open: boolean; onClose: () => void; }

const Chips = ({ name, options, type }: { name: string; options: string[]; type: "radio" | "checkbox" }) => (
  <div className="chips">
    {options.map((o) => (
      <label className="chip" key={o}>
        <input type={type} name={name} value={o} required={name === "language"} />
        <span>{o}</span>
      </label>
    ))}
  </div>
);

export const WorkshopSignupModal = ({ open, onClose }: Props) => {
  const formRef = useRef<HTMLFormElement>(null);
  const topicsRef = useRef<HTMLFieldSetElement>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    if (f.get("website")) return;
    if (!f.getAll("topics").length) {
      setError("Pick at least one workshop.");
      topicsRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const g = (k: string) => String(f.get(k) || "").trim();
    const all = (k: string) => f.getAll(k).join("; ");
    const fields: [string, string][] = [
      ["Submitted at", new Date().toISOString()],
      ["Name", g("name")], ["Email", g("email")], ["Company", g("company")], ["Role", g("role")],
      ["Company or team size", g("size")], ["Frequent tasks", all("daily_tasks")], ["Something else", g("task")],
      ["Personal AI tools", all("personal_tools")], ["Work AI tools", all("work_tools")],
      ["Workshops of interest", all("topics")], ["Preferred language", g("language")], ["Consent", g("consent")],
    ];
    setSending(true);
    try {
      const { error: err } = await supabase.functions.invoke("send-workshop-signup-via-gmail", {
        body: { name: g("name"), email: g("email"), website: g("website"), fields },
      });
      if (err) throw err;
      setDone(true);
    } catch (x) {
      console.error(x);
      setError("That didn't send. Your answers are still here, so please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="!rounded-xl !p-0 !max-w-[640px] !w-[calc(100vw-24px)] !top-4 sm:!top-[50%] !translate-y-0 sm:!translate-y-[-50%] max-h-[calc(100vh-32px)] sm:max-h-[92vh] overflow-y-auto !border-0"
      >
        <style>{CSS}</style>
        <div className="wi">
          <div className="brand">Traidupp</div>
          {done ? (
            <div className="done">
              <DialogTitle asChild><h2>You're on the list.</h2></DialogTitle>
              <DialogDescription asChild><p>We'll email you when booking opens.</p></DialogDescription>
              <button type="button" className="submit" onClick={onClose}>Close</button>
            </div>
          ) : (
            <>
              <div>
                <DialogTitle asChild>
                  <h1>AI adoption for experts: close the gap between <em>AI use and AI skill</em></h1>
                </DialogTitle>
                <DialogDescription asChild>
                  <p>89% of surveyed Swiss employees use AI at work. Only 24% of surveyed Swiss organisations require AI training. In three hours, with no coding, you build a working agent and practise agentic workflows, data safety, AI literacy and feedback loops.</p>
                </DialogDescription>
                <p className="note">Sources: <a href="https://www.ey.com/en_ch/newsroom/2026/05/artificial-intelligence-widely-established-in-swiss-companies-but-many-are-still-in-the-early-stages-of-scaling" target="_blank" rel="noopener noreferrer">EY AI Survey 2026</a> (89%) and <a href="https://www.deloitte.com/ch/en/issues/generative-ai/switzerland-invests-in-ai.html" target="_blank" rel="noopener noreferrer">Deloitte, 2025 survey</a> (24%)</p>
                <ul className="facts"><li>3 hours</li><li>Groups of 10</li><li>Impact Hub Geneva</li><li>CHF 85 per workshop</li></ul>
                <p>Join the list and we'll email you when booking opens.</p>
                <p className="note">Joining is free and does not reserve a seat. Fields marked * are required.</p>
              </div>

              <form ref={formRef} onSubmit={handleSubmit}>
                <div className="q"><label htmlFor="wi-name">Full name *</label><input id="wi-name" name="name" type="text" autoComplete="name" required maxLength={200} /></div>
                <div className="q"><label htmlFor="wi-email">Email *</label><input id="wi-email" name="email" type="email" autoComplete="email" required maxLength={320} /></div>
                <div className="q"><label htmlFor="wi-company">Company or organisation *</label><input id="wi-company" name="company" type="text" autoComplete="organization" required maxLength={200} /></div>
                <div className="q"><label htmlFor="wi-role">Your role *</label><input id="wi-role" name="role" type="text" autoComplete="organization-title" required maxLength={200} /></div>
                <fieldset className="q"><legend>How big is your company or team?</legend><Chips name="size" type="radio" options={SIZES} /></fieldset>
                <fieldset className="q">
                  <legend>What's something you do very often, that AI could do?<span className="hint">Pick all that apply</span></legend>
                  <Chips name="daily_tasks" type="checkbox" options={DAILY_TASKS} />
                  <label htmlFor="wi-task" className="hint" style={{ margin: "14px 0 8px" }}>Something else? Please leave out client names and confidential details.</label>
                  <textarea id="wi-task" name="task" maxLength={600} />
                </fieldset>
                <fieldset className="q"><legend>Which AI tools do you use in your personal life?<span className="hint">Pick all that apply</span></legend><Chips name="personal_tools" type="checkbox" options={PERSONAL_TOOLS} /></fieldset>
                <fieldset className="q"><legend>Which AI tools do you use for work?<span className="hint">Pick all that apply</span></legend><Chips name="work_tools" type="checkbox" options={WORK_TOOLS} /></fieldset>
                <fieldset className="q" ref={topicsRef}>
                  <legend>Which workshops interest you? *<span className="hint">Pick as many as you like</span></legend>
                  {TOPIC_GROUPS.map((g) => (
                    <div key={g.group}>
                      <p className="group">{g.group}</p>
                      {g.items.map(([t, d]) => (
                        <label className="topic" key={t}>
                          <input type="checkbox" name="topics" value={t} />
                          <span><b>{t}</b><small>{d}</small></span>
                        </label>
                      ))}
                    </div>
                  ))}
                </fieldset>
                <fieldset className="q"><legend>Preferred language *</legend><Chips name="language" type="radio" options={LANGUAGES} /></fieldset>
                <label className="consent"><input type="checkbox" name="consent" value="Yes" required /><span>Email me about these workshops, including when booking opens. *</span></label>
                <div className="trap" aria-hidden="true"><label>Leave empty<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
                {error && <p className="error" role="alert">{error}</p>}
                <button type="submit" className="submit" disabled={sending}>{sending ? "Sending" : "Join the list"}</button>
              </form>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WorkshopSignupModal;
