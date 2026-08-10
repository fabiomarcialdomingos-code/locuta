import { useEffect, useMemo, useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { getAnonId, TODAY_POLL, TODAY_INTERACTION_PROMPT } from "@/lib/anon-id";

const FALLBACK_POLL_OPTIONS = ["Mano", "Mermão", "Meu rei", "Tchê"];

const RANK_STYLES = ["bg-yellow", "bg-ink-400", "bg-orange"];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function weekStartISO(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

export function FeedSection() {
  const qc = useQueryClient();
  const [anonId, setAnonId] = useState<string>("");
  const [response, setResponse] = useState("");
  const [showAllJokes, setShowAllJokes] = useState(false);
  const [todayLabel, setTodayLabel] = useState("");

  useEffect(() => {
    setAnonId(getAnonId());
    setTodayLabel(
      new Date().toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }),
    );
  }, []);

  // Piadas do dia (banco)
  const jokesQuery = useQuery({
    queryKey: ["jokes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("jokes")
        .select("id, text")
        .eq("is_active", true)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const allJokes = jokesQuery.data ?? [];
  const jokes = useMemo(() => {
    if (showAllJokes) return allJokes.map((j, i) => ({ ...j, n: i + 1 }));
    if (allJokes.length === 0) return [];
    const dayIndex = Math.floor(Date.parse(todayISO()) / 86_400_000);
    return [0, 1, 2].map((k) => {
      const j = allJokes[(dayIndex * 3 + k) % allJokes.length]!;
      return { ...j, n: k + 1 };
    });
  }, [allJokes, showAllJokes]);

  // Enquete da semana (banco)
  const pollWeekStart = weekStartISO();
  const pollQuery = useQuery({
    queryKey: ["daily_poll", pollWeekStart],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("daily_polls")
        .select("question, options")
        .eq("week_start", pollWeekStart)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const pollQuestion = pollQuery.data?.question ?? TODAY_POLL.question;
  const pollOptions = useMemo(
    () => pollQuery.data?.options ?? FALLBACK_POLL_OPTIONS,
    [pollQuery.data],
  );

  // Poll data
  const votesQuery = useQuery({
    queryKey: ["poll_votes", pollWeekStart],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("poll_votes")
        .select("option, anon_id")
        .eq("day", pollWeekStart);
      if (error) throw error;
      return data ?? [];
    },
  });

  const { counts, total, myVote } = useMemo(() => {
    const rows = votesQuery.data ?? [];
    const counts = new Map<string, number>();
    pollOptions.forEach((o) => counts.set(o, 0));

    let mine: string | null = null;
    for (const r of rows) {
      counts.set(r.option, (counts.get(r.option) ?? 0) + 1);
      if (r.anon_id === anonId) mine = r.option;
    }
    return { counts, total: rows.length, myVote: mine };
  }, [votesQuery.data, anonId]);

  const voteMutation = useMutation({
    mutationFn: async (option: string) => {
      const { error } = await supabase
        .from("poll_votes")
        .insert({ option, anon_id: anonId, day: pollWeekStart });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Voto registrado!");
      qc.invalidateQueries({ queryKey: ["poll_votes", pollWeekStart] });
    },
    onError: (e: Error) => {
      const msg = e.message.includes("duplicate") ? "Você já votou esta semana 😉" : e.message;
      toast.error(msg);
    },
  });

  // Interactions
  const interactionsQuery = useQuery({
    queryKey: ["interactions", todayISO()],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("interactions")
        .select("response, created_at")
        .eq("day", todayISO())
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data ?? [];
    },
  });

  const interactionMutation = useMutation({
    mutationFn: async (text: string) => {
      const { error } = await supabase.from("interactions").insert({
        response: text,
        prompt: TODAY_INTERACTION_PROMPT,
        anon_id: anonId,
        day: todayISO(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Resposta enviada!");
      setResponse("");
      qc.invalidateQueries({ queryKey: ["interactions", todayISO()] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rankingSorted = useMemo(() => {
    const arr = pollOptions
      .map((label) => ({ label, count: counts.get(label) ?? 0 }))
      .sort((a, b) => b.count - a.count);
    return arr.map((r, i) => ({
      ...r,
      pos: i + 1,
      pct: total ? Math.round((r.count / total) * 100) : 0,
      bg: RANK_STYLES[i] ?? "bg-ink-400",
    }));
  }, [counts, total, pollOptions]);

  return (
    <section className="card-surface soft-shadow rounded-[20px] p-5 md:p-6 space-y-5">
      {/* Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] gap-5">
        {/* Piadas */}
        <div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 mb-4">
            <span className="text-2xl row-span-2 sm:row-span-1" aria-hidden="true">
              🔥
            </span>
            <h2 className="text-lg md:text-xl font-extrabold text-ink-900 truncate">
              Piadas do dia
            </h2>
            <button
              type="button"
              onClick={() => setShowAllJokes((v) => !v)}
              className="row-span-2 sm:row-span-1 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-surface-alt shrink-0"
            >
              {showAllJokes ? "Ver menos" : "Ver todas"}
            </button>
            <span className="text-xs md:text-sm text-ink-500 col-start-2 sm:col-start-2">
              {new Date().toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {jokes.map((j) => (
              <div
                key={j.id}
                className="card-surface p-4 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:border-purple/40 group"
              >
                <div className="flex items-start justify-between">
                  <div className="grid h-7 w-7 place-items-center rounded-full bg-ink-900 text-white text-xs font-bold transition-colors duration-300 group-hover:bg-purple">
                    {j.n}
                  </div>
                  <span
                    className="text-xl transition-transform duration-300 group-hover:scale-110"
                    aria-hidden="true"
                  >
                    😂
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-ink-700 min-h-[70px] transition-colors duration-300 group-hover:text-ink-900">
                  {j.text}
                </p>
                <Link
                  to="/tradutor"
                  search={{ frase: j.text }}
                  className="mt-auto w-full rounded-[10px] bg-yellow px-3 py-2.5 text-center text-[13px] font-bold text-ink-900 hover:brightness-95 transition"
                >
                  Traduzir piada
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Votação */}
        <div className="card-surface p-4 md:p-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl" aria-hidden="true">
              🗳️
            </span>
            <h3 className="text-base md:text-lg font-extrabold text-ink-900">Votação da semana</h3>
          </div>
          <p className="text-[13px] text-ink-500 mb-4">{pollQuestion}</p>
          <div className="space-y-3">
            {pollOptions.map((label) => {
              const count = counts.get(label) ?? 0;
              const pct = total ? Math.round((count / total) * 100) : 0;
              const isMine = myVote === label;
              const disabled = !!myVote || voteMutation.isPending || !anonId;
              return (
                <button
                  type="button"
                  key={label}
                  disabled={disabled}
                  onClick={() => voteMutation.mutate(label)}
                  className={
                    "w-full flex items-center gap-3 text-left transition " +
                    (disabled ? "cursor-not-allowed opacity-90" : "hover:opacity-80")
                  }
                >
                  <span
                    className={
                      "grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 " +
                      (isMine ? "border-green" : "border-ink-400")
                    }
                  >
                    {isMine && <span className="h-2 w-2 rounded-full bg-green" />}
                  </span>
                  <span className="w-16 text-[13px] font-semibold text-ink-700">{label}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-surface-alt overflow-hidden">
                    <div
                      className={"h-full rounded-full " + (isMine ? "bg-green" : "bg-purple/60")}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-9 text-right text-[12px] font-semibold text-ink-500">
                    {pct}%
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-border text-[11px] text-ink-400 text-right">
            {myVote ? "Você já votou esta semana. " : "Clique numa opção para votar. "}
            Total de votos: {total.toLocaleString("pt-BR")}
          </div>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Interaja */}
        <div className="card-surface p-4 md:p-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg" aria-hidden="true">
              💬
            </span>
            <h3 className="font-extrabold text-ink-900">Interaja!</h3>
          </div>
          <p className="text-[13px] text-ink-500 mb-3">{TODAY_INTERACTION_PROMPT}</p>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = response.trim();
              if (!trimmed) return toast.error("Digite uma resposta primeiro");
              if (!anonId) return;
              interactionMutation.mutate(trimmed);
            }}
          >
            <input
              type="text"
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              maxLength={280}
              placeholder="Digite sua resposta..."
              className="flex-1 h-11 rounded-[10px] border border-border bg-white px-3 text-sm text-ink-700 placeholder:text-ink-400 outline-none focus:border-purple focus:ring-2 focus:ring-purple/20"
            />
            <button
              type="submit"
              disabled={interactionMutation.isPending}
              className="shrink-0 rounded-[10px] bg-purple px-4 text-sm font-semibold text-white hover:brightness-95 inline-flex items-center gap-2 whitespace-nowrap h-11 disabled:opacity-60"
            >
              <span className="hidden sm:inline">Enviar resposta</span>
              {interactionMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
          {(interactionsQuery.data?.length ?? 0) > 0 && (
            <ul className="mt-3 space-y-1.5">
              {interactionsQuery.data!.map((r, i) => (
                <li key={i} className="text-[12px] text-ink-500 truncate">
                  <span className="text-ink-700 font-semibold">•</span> {r.response}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Ranking */}
        <div className="card-surface p-4 md:p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg" aria-hidden="true">
              🏆
            </span>
            <h3 className="font-extrabold text-ink-900">Ranking do dia</h3>
            <button
              type="button"
              onClick={() => qc.invalidateQueries({ queryKey: ["poll_votes", pollWeekStart] })}
              className="ml-auto text-xs font-semibold text-purple hover:underline"
            >
              Atualizar
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {rankingSorted.slice(0, 3).map((r) => (
              <div key={r.label} className="flex flex-col items-center gap-2">
                <div
                  className={
                    "grid h-10 w-10 place-items-center rounded-full text-sm font-bold text-white " +
                    r.bg
                  }
                >
                  {r.pos}
                </div>
                <div className="text-[13px] font-bold text-ink-900 text-center">{r.label}</div>
                <div className="text-[11px] text-ink-500">{r.pct}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
