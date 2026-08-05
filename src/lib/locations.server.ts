const UF_LIST = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;

export function isValidUf(uf: string): boolean {
  return (UF_LIST as readonly string[]).includes(uf);
}

const cache = new Map<string, string[]>();

export async function fetchCitiesByUf(uf: string): Promise<string[]> {
  const cached = cache.get(uf);
  if (cached) return cached;

  const res = await fetch(
    `https://servicosdados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`,
    { headers: { Accept: "application/json" } },
  );
  if (!res.ok) throw new Error(`IBGE respondeu ${res.status}`);

  const json = (await res.json()) as Array<{ nome?: string }>;
  const cities = json
    .map((m) => (m.nome ?? "").trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, "pt-BR"));

  cache.set(uf, cities);
  return cities;
}
