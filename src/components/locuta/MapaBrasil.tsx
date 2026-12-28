import { useId } from "react";
import { ESTADOS_MAPA, MAPA_VIEWBOX } from "@/lib/mapa-brasil";
import type { Uf } from "@/lib/falares";

type Props = {
  /** Cor de cada estado. Sem cor, fica apagado. */
  cores: Partial<Record<Uf, string>>;
  descricao: string;
  apagado?: string;
  siglas?: boolean;
  onEscolher?: (uf: Uf) => void;
  className?: string;
};

export function MapaBrasil({
  cores,
  descricao,
  apagado = "#6a3fc0",
  siglas,
  onEscolher,
  className,
}: Props) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox={MAPA_VIEWBOX} role="img" aria-label={descricao} className={className}>
      <defs>
        <pattern id={`p${id}`} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="4.5" cy="4.5" r="3.5" fill="#fff" />
        </pattern>
        <mask id={`m${id}`}>
          <rect width="613" height="639" fill={`url(#p${id})`} />
        </mask>
      </defs>
      <g mask={`url(#m${id})`}>
        {ESTADOS_MAPA.map((e) => (
          <path key={e.uf} d={e.d} fill={cores[e.uf] ?? apagado} className="mapa-estado" />
        ))}
      </g>
      {onEscolher &&
        ESTADOS_MAPA.map((e) => (
          <path
            key={e.uf}
            d={e.d}
            fill="transparent"
            className="cursor-pointer hover:fill-white/20"
            onClick={() => onEscolher(e.uf)}
          >
            <title>{e.nome}</title>
          </path>
        ))}
      {siglas &&
        ESTADOS_MAPA.map((e) => (
          <text
            key={e.uf}
            x={e.x}
            y={e.y + 5}
            textAnchor="middle"
            className="pointer-events-none fill-white text-[15px] font-extrabold"
            stroke="#2c0a66"
            strokeWidth="4"
            paintOrder="stroke"
          >
            {e.uf}
          </text>
        ))}
    </svg>
  );
}
