const cache = new Map<string, string[]>();

/** Lista de cidades de uma UF, a partir da base local (sem depender de rede). */
export async function getCitiesByUf(uf: string): Promise<string[]> {
  const key = uf.toUpperCase();
  const cached = cache.get(key);
  if (cached) return cached;

  const { carregarMunicipios, ehUf } = await import("municipios-brasil");
  if (!ehUf(key)) return [];
  const api = await carregarMunicipios();
  const cities = api
    .porEstado(key)
    .map((m) => m.nome)
    .sort((a, b) => a.localeCompare(b, "pt-BR"));

  cache.set(key, cities);
  return cities;
}
