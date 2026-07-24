import { Link2 } from "lucide-react";
import { toast } from "sonner";

const SHARE_TEXT = "Descobri o GíriaFácil — traduz frases pros sotaques do Brasil todo 🇧🇷😎";

function getUrl() {
  return typeof window !== "undefined" ? window.location.href : "https://giriafacil.app";
}

export function ShareBanner() {
  const url = getUrl();

  const handleWhatsApp = () => {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(SHARE_TEXT + " " + url)}`,
      "_blank",
      "noopener",
    );
  };
  const handleInstagram = async () => {
    try {
      await navigator.clipboard.writeText(SHARE_TEXT + " " + url);
      toast.info("Texto copiado — cole no seu story do Instagram");
    } catch {
      toast.error("Não foi possível copiar");
    }
  };
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copiado!");
    } catch {
      toast.error("Não foi possível copiar o link");
    }
  };

  return (
    <section className="rounded-2xl bg-yellow-soft p-5 md:p-6">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl" aria-hidden="true">
            🔥
          </span>
          <div>
            <h3 className="text-base md:text-lg font-extrabold text-ink-900">
              Compartilhe e espalhe a zoeira!
            </h3>
            <p className="text-[13px] text-ink-500">Traduza, compartilhe e marque os amigos!</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleWhatsApp}
            className="inline-flex items-center gap-2 rounded-xl bg-green px-4 py-2.5 text-sm font-semibold text-white hover:brightness-95"
          >
            <span aria-hidden="true">💬</span> WhatsApp
          </button>
          <button
            type="button"
            onClick={handleInstagram}
            className="inline-flex items-center gap-2 rounded-xl bg-pink px-4 py-2.5 text-sm font-semibold text-white hover:brightness-95"
          >
            <span aria-hidden="true">📸</span> Instagram
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-white border border-border px-4 py-2.5 text-sm font-semibold text-ink-700 hover:bg-surface-alt"
          >
            <Link2 className="h-4 w-4" /> Copiar link
          </button>
        </div>
      </div>
    </section>
  );
}
