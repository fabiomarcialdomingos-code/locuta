/** A página de teste não abre o WhatsApp nem baixa arquivos: mostra o que seria enviado. */
import { desenharCartao } from "../src/lib/cartao";
export { desenharCartao, copiarLink } from "../src/lib/cartao";

type Cartao = Parameters<typeof desenharCartao>[0];

function mostrar(mensagem: string, imagem?: string) {
  const d = document.createElement("dialog");
  d.className =
    "m-auto max-h-[92dvh] w-[min(420px,92vw)] overflow-auto rounded-2xl bg-white p-5 text-onyx backdrop:bg-black/60";
  d.style.margin = "auto";
  const titulo = document.createElement("h2");
  titulo.className = "text-lg";
  titulo.textContent = "É isto que vai para o WhatsApp";
  d.append(titulo);
  if (imagem) {
    const i = document.createElement("img");
    i.src = imagem;
    i.alt = "Cartão para compartilhar";
    i.className = "mt-3 w-full rounded-xl";
    d.append(i);
  }
  const texto = document.createElement("p");
  texto.className = "mt-3 whitespace-pre-line break-words";
  texto.textContent = mensagem;
  const fechar = document.createElement("button");
  fechar.className = "mt-4 min-h-12 w-full rounded-xl bg-onyx font-bold text-white";
  fechar.textContent = "Fechar";
  fechar.onclick = () => d.close();
  d.append(texto, fechar);
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
}

const lerImagem = async (c: Cartao) => {
  const leitor = new FileReader();
  const pronto = new Promise<string>((ok) => (leitor.onload = () => ok(String(leitor.result))));
  leitor.readAsDataURL(await desenharCartao(c));
  return pronto;
};

export async function compartilhar(o: { texto: string; url: string; cartao: Cartao }) {
  mostrar(`${o.texto}\n${o.url}`, await lerImagem(o.cartao));
}
export const baixarCartao = async (_: string, c: Cartao) =>
  mostrar("No site, este botão salva a imagem no aparelho.", await lerImagem(c));
export const abrirWhatsApp = (_: string, mensagem: string) => mostrar(mensagem);
