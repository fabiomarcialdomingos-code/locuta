import { useEffect, useMemo, useState } from "react";
import { Trophy, HelpCircle, CheckCircle2, XCircle, Flame, Share2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getAnonId } from "@/lib/anon-id";
import { SITE_URL } from "@/lib/site";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

type Challenge = {
  id: string;
  day: string;
  phrase: string;
  correct_option: string;
  options: string[];
  explanation: string | null;
};

export function ChallengeSection() {
  const anonId = getAnonId();
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { data: challenge, isLoading } = useQuery({
    queryKey: ["daily_challenge", todayISO()],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("daily_challenges")
        .select("id, day, phrase, correct_option, options, explanation")
        .eq("day", todayISO())
        .maybeSingle();
      if (error) throw error;
      return data as Challenge | null;
    },
  });

  const { data: streakData } = useQuery({
    queryKey: ["challenge_streak", anonId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_streak", { _anon_id: anonId });
      if (error) throw error;
      const row = (data ?? [])[0];
      return row ? { streak: row.streak ?? 0, lastPlayed: row.last_played } : { streak: 0, lastPlayed: null };
    },
  });

  const streak = streakData?.streak ?? 0;
  const lastPlayed = streakData?.lastPlayed ?? null;

  useEffect(() => {
    if (challenge && lastPlayed === challenge.day) {
      setSubmitted(true);
    }
  }, [challenge, lastPlayed]);

  const saveStreak = useMutation({
    mutationFn: async ({ streak, lastPlayed }: { streak: number; lastPlayed: string }) => {
      const { error } = await supabase.rpc("upsert_streak", {
        _anon_id: anonId,
        _streak: streak,
        _last_played: lastPlayed,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["challenge_streak", anonId] }),
  });

  const isCorrect = selected === challenge?.correct_option;
  const shuffledOptions = useMemo(() => {
    if (!challenge) return [];
    const opts = [...challenge.options];
    return opts.sort(() => Math.random() - 0.5);
  }, [challenge]);

  function handleSubmit() {
    if (!selected || !challenge) return;
    setSubmitted(true);
    const newStreak = isCorrect ? streak + 1 : 0;
    saveStreak.mutate({ streak: newStreak, lastPlayed: challenge.day });
    if (isCorrect) toast.success("Acertou! 🔥 Sequência atualizada.");
    else toast.error(`Errou! A resposta era: ${challenge.correct_option}`);
  }

  function shareResult() {
    if (!challenge) return;
    const text = isCorrect
      ? `🔥 Acertei o Desafio do Sotaque de hoje no GíriaFácil! Sequência: ${streak + 1} dias.`
      : `😅 errei o Desafio do Sotaque de hoje no GíriaFácil. Tenta você também!`;
    const url = `${SITE_URL}/desafio`;
    const shareText = `${text}\n${url}`;
    if (navigator.share) {
      navigator.share({ title: "Desafio do Sotaque — GíriaFácil", text: shareText });
    } else {
      navigator.clipboard.writeText(shareText);
      toast.success("Resultado copiado!");
    }
  }

  return (
    <section className="space-y-5" aria-label="Desafio do Sotaque">
      <div className="card-gradient rounded-2xl p-5 md:p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-yellow p-2.5 text-ink-900 shadow-soft">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-extrabold text-ink-900">Desafio do Sotaque</h2>
              <p className="text-xs md:text-sm text-ink-500">Adivinhe a origem da frase e mantenha a sequência.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2 border border-border">
            <Flame className="w-4 h-4 text-orange" />
            <span className="text-sm font-extrabold text-ink-900">{streak}</span>
            <span className="text-[10px] text-ink-500 uppercase font-bold">dias</span>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-10 text-ink-400 text-sm">Carregando desafio...</div>
        ) : !challenge ? (
          <div className="text-center py-10 text-ink-500 text-sm">
            <HelpCircle className="w-8 h-8 mx-auto mb-2 text-ink-300" />
            Nenhum desafio disponível hoje. Volte amanhã!
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-surface rounded-xl border border-border p-5 text-center shadow-soft">
              <p className="text-xs font-bold text-purple uppercase tracking-wide mb-2">Frase de hoje</p>
              <blockquote className="text-lg md:text-xl font-extrabold text-ink-900 italic">
                "{challenge.phrase}"
              </blockquote>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shuffledOptions.map((opt) => {
                const isSelected = selected === opt;
                const isCorrectAnswer = opt === challenge.correct_option;
                let btnClass = "bg-white border-border text-ink-800 hover:border-purple/40 hover:bg-purple/5";
                if (submitted) {
                  if (isCorrectAnswer) btnClass = "bg-green-500 border-green-500 text-white";
                  else if (isSelected) btnClass = "bg-red-500 border-red-500 text-white";
                  else btnClass = "bg-surface border-border text-ink-400";
                } else if (isSelected) {
                  btnClass = "bg-purple border-purple text-white";
                }

                return (
                  <button
                    key={opt}
                    disabled={submitted}
                    onClick={() => setSelected(opt)}
                    className={`rounded-xl border px-4 py-3 text-sm font-bold transition-all text-left ${btnClass}`}
                  >
                    <span className="flex items-center gap-2">
                      {submitted && isCorrectAnswer && <CheckCircle2 className="w-4 h-4" />}
                      {submitted && isSelected && !isCorrectAnswer && <XCircle className="w-4 h-4" />}
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            {!submitted ? (
              <button
                onClick={handleSubmit}
                disabled={!selected}
                className="w-full rounded-xl bg-ink-900 text-white font-extrabold py-3 text-sm shadow-soft disabled:opacity-50 disabled:cursor-not-allowed hover:bg-ink-800 transition-colors"
              >
                Responder
              </button>
            ) : (
              <div className="space-y-3">
                <div
                  className={`rounded-xl p-4 text-sm font-bold text-center ${
                    isCorrect ? "bg-green-soft text-green" : "bg-red-100 text-red-600"
                  }`}
                >
                  {isCorrect
                    ? "🎉 Acertou! Você conhece bem os sotaques do Brasil."
                    : `😅 Errou! A resposta certa era "${challenge.correct_option}".`}
                </div>
                {challenge.explanation && (
                  <p className="text-sm text-ink-600 bg-surface rounded-xl p-4 border border-border">
                    {challenge.explanation}
                  </p>
                )}
                <button
                  onClick={shareResult}
                  className="w-full rounded-xl bg-purple text-white font-extrabold py-3 text-sm shadow-soft hover:bg-purple/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" /> Compartilhar resultado
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
