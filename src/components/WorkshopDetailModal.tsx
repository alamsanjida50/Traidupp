import { X } from "lucide-react";

interface WorkshopDetailModalProps {
  open: boolean;
  onClose: () => void;
}

const WorkshopDetailModal = ({ open, onClose }: WorkshopDetailModalProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        className="relative bg-cream w-full max-w-2xl max-h-[85vh] overflow-y-auto"
        style={{ border: "1px solid var(--warm-border)" }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-warm hover:text-ink transition-colors"
        >
          <X size={20} />
        </button>

        <div className="p-8" style={{ fontSize: 15, lineHeight: 1.7 }}>
          <p className="text-muted-warm" style={{ marginBottom: 16 }}>
            Most professionals use AI.
          </p>
          <p className="text-muted-warm" style={{ marginBottom: 16 }}>
            But very few have turned it into a real productivity system.
          </p>
          <p className="text-muted-warm" style={{ marginBottom: 16 }}>
            On Saturday, July 11th, 2026 in Geneva, Switzerland, we’re hosting a hands-on Claude workshop:
          </p>

          <h2 className="font-display" style={{ fontSize: 24, marginBottom: 12, lineHeight: 1.2 }}>
            Build Your Personal AI Chief of Staff in One Day
          </h2>

          <p className="text-muted-warm" style={{ marginBottom: 16 }}>
            You will leave with at least one working Claude-powered agent designed around your own workflow, for example for meeting prep, document review, follow-ups, research, planning, or recurring admin tasks.
          </p>

          <p className="text-muted-warm" style={{ marginBottom: 16 }}>
            <strong>This is not a theory session.</strong> It is an implementation day.
          </p>

          <p className="text-muted-warm" style={{ marginBottom: 8 }}>
            <strong>You will learn how to:</strong>
          </p>
          <ul className="text-muted-warm space-y-1" style={{ marginBottom: 16, paddingLeft: 20 }}>
            <li>→ identify high-value workflows</li>
            <li>→ turn them into reusable Claude-based agents</li>
            <li>→ test and refine your agent</li>
            <li>→ build more after the workshop</li>
          </ul>

          <p className="text-muted-warm" style={{ marginBottom: 16 }}>
            Small peer groups of five. No coding required. Designed for professionals who want to save time and improve output.
          </p>

          <div className="space-y-1 text-muted-warm" style={{ marginBottom: 20 }}>
            <p>📍 Geneva, Switzerland</p>
            <p>📅 Saturday, July 11th, 2026, 10:00–17:00 o’clock, networking, coffee breaks and lunch included</p>
            <p>💬 Language: English</p>
            <p>🎟 Early bird: CHF 900 – Regular price: CHF 1500</p>
          </div>

          <p className="text-muted-warm" style={{ marginBottom: 16 }}>
            Message me if you want the details.
          </p>

          <p className="text-muted-warm" style={{ fontSize: 13 }}>
            #ai #artificialintelligence #switzerland #claude #lifelonglearning
          </p>
        </div>
      </div>
    </div>
  );
};

export default WorkshopDetailModal;
