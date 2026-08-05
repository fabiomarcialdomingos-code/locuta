import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fetchCitiesByUf, isValidUf } from "./locations.server";

export const getCitiesByUf = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z
      .object({ uf: z.string().length(2).toUpperCase() })
      .parse(input),
  )
  .handler(async ({ data }): Promise<string[]> => {
    if (!isValidUf(data.uf)) throw new Error("UF inválida");
    return fetchCitiesByUf(data.uf);
  });
