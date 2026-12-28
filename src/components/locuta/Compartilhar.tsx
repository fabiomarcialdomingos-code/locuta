import { Copy, ImageDown, Share2 } from "lucide-react";
import { baixarCartao, compartilhar, copiarLink } from "@/lib/cartao";

type Props = Parameters<typeof compartilhar>[0] & { rotulo: string };

export function Compartilhar({ rotulo, ...dados }: Props) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => void compartilhar(dados)}
        className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-onyx px-3 font-bold whitespace-nowrap text-white hover:bg-noite-2"
      >
        <Share2 className="h-5 w-5" aria-hidden="true" /> {rotulo}
      </button>
      <button
        type="button"
        onClick={() => void baixarCartao(dados.tipo, dados.cartao)}
        aria-label="Baixar a imagem"
        title="Baixar a imagem"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-onyx text-onyx hover:bg-onyx hover:text-white"
      >
        <ImageDown className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => void copiarLink(dados.tipo, `${dados.texto}\n${dados.url}`)}
        aria-label="Copiar o link"
        title="Copiar o link"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-onyx text-onyx hover:bg-onyx hover:text-white"
      >
        <Copy className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
