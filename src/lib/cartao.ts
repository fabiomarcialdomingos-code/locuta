import { toast } from "sonner";
import { ESTADOS_MAPA } from "./mapa-brasil";
import type { Uf } from "./falares";
import { medir } from "./medir";

type Dados = {
  chamada: string;
  titulo: string;
  linhas: string[];
  cores: Partial<Record<Uf, string>>;
};

const TITULO = '"Unbounded Variable", sans-serif';
const TEXTO = '"Figtree Variable", sans-serif';

/** Quebra o texto na largura e reduz a letra até caber no número de linhas. */
function escrever(
  c: CanvasRenderingContext2D,
  texto: string,
  o: { x: number; y: number; largura: number; tamanho: number; linhas: number; fonte: string },
): number {
  for (let t = o.tamanho; ; t -= 4) {
    c.font = o.fonte.replace("$", String(t));
    const linhas: string[] = [""];
    for (const p of texto.split(" ")) {
      const tentativa = `${linhas[linhas.length - 1]} ${p}`.trim();
      if (c.measureText(tentativa).width <= o.largura) linhas[linhas.length - 1] = tentativa;
      else linhas.push(p);
    }
    const cabe =
      linhas.length <= o.linhas && linhas.every((l) => c.measureText(l).width <= o.largura);
    if (!cabe && t > 24) continue;
    linhas.forEach((l, i) => c.fillText(l, o.x, o.y + i * t * 1.18));
    return o.y + (linhas.length - 1) * t * 1.18;
  }
}

/** Cartão vertical de 1080 x 1350, feito no próprio aparelho. */
export async function desenharCartao({ chamada, titulo, linhas, cores }: Dados): Promise<Blob> {
  await Promise.all([
    document.fonts.load(`800 60px ${TITULO}`),
    document.fonts.load(`600 40px ${TEXTO}`),
  ]);
  const tela = document.createElement("canvas");
  tela.width = 1080;
  tela.height = 1350;
  const c = tela.getContext("2d")!;
  c.fillStyle = "#2c0a66";
  c.fillRect(0, 0, 1080, 1350);

  // Mapa em pontos, no alto.
  c.save();
  c.translate(220, 50);
  c.scale(1.05, 1.05);
  for (const e of ESTADOS_MAPA) {
    const forma = new Path2D(e.d);
    c.save();
    c.clip(forma);
    c.fillStyle = cores[e.uf] ?? "#6a3fc0";
    c.beginPath();
    for (let x = 4.5; x < 613; x += 9)
      for (let y = 4.5; y < 639; y += 9) {
        if (Math.abs(x - e.x) > 190 || Math.abs(y - e.y) > 190) continue;
        c.moveTo(x + 3.5, y);
        c.arc(x, y, 3.5, 0, 7);
      }
    c.fill();
    c.restore();
  }
  c.restore();

  c.fillStyle = "#ffd21f";
  c.fillRect(0, 760, 1080, 590);
  c.fillStyle = "#1b0540";
  c.font = `700 38px ${TEXTO}`;
  c.fillText(chamada, 70, 840);
  let y = escrever(c, titulo, {
    x: 70,
    y: 925,
    largura: 940,
    tamanho: 72,
    linhas: 2,
    fonte: `800 $px ${TITULO}`,
  });
  y += 70;
  for (const l of linhas)
    y =
      escrever(c, l, {
        x: 70,
        y,
        largura: 940,
        tamanho: 40,
        linhas: 2,
        fonte: `600 $px ${TEXTO}`,
      }) + 56;
  c.fillStyle = "#1b0540";
  c.fillRect(0, 1262, 1080, 88);
  c.fillStyle = "#ffd21f";
  c.font = `800 36px ${TITULO}`;
  c.fillText("locuta", 70, 1319);
  c.fillStyle = "#ffffff";
  c.font = `600 36px ${TEXTO}`;
  c.textAlign = "right";
  c.fillText("locuta.com.br", 1010, 1319);

  return new Promise((ok, falha) =>
    tela.toBlob((b) => (b ? ok(b) : falha(new Error("Cartão vazio"))), "image/png"),
  );
}

/** Abre o compartilhamento do celular com a imagem; sem suporte, abre o WhatsApp. */
export async function compartilhar(o: {
  tipo: "teste" | "pergunta";
  texto: string;
  url: string;
  cartao: Dados;
}) {
  const mensagem = `${o.texto}\n${o.url}`;
  try {
    const arquivo = new File([await desenharCartao(o.cartao)], "locuta.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [arquivo] })) {
      await navigator.share({ files: [arquivo], text: mensagem });
      medir("share_click", { conteudo: o.tipo, meio: "aparelho" });
      return;
    }
  } catch (e) {
    // A pessoa fechou a janela de compartilhar: não insistir com outra.
    if (e instanceof DOMException && e.name === "AbortError") return;
  }
  abrirWhatsApp(o.tipo, mensagem);
}

export function abrirWhatsApp(tipo: string, mensagem: string) {
  medir("share_click", { conteudo: tipo, meio: "whatsapp" });
  window.open(`https://wa.me/?text=${encodeURIComponent(mensagem)}`, "_blank", "noopener");
}

export async function baixarCartao(tipo: string, cartao: Dados) {
  try {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await desenharCartao(cartao));
    a.download = "locuta.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    medir("share_click", { conteudo: tipo, meio: "imagem" });
  } catch {
    toast.error("Não foi possível criar a imagem");
  }
}

export async function copiarLink(tipo: string, mensagem: string) {
  try {
    await navigator.clipboard.writeText(mensagem);
    toast.success("Copiado! Agora é só colar na conversa.");
    medir("share_click", { conteudo: tipo, meio: "copiar" });
  } catch {
    toast.error("Não foi possível copiar");
  }
}
