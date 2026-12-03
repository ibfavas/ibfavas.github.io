import React, { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, ExternalLink, Gamepad2, HelpCircle, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import {
  isOsintAnswerCorrect,
  OSINT_ROUNDS,
  PHISH_CASES,
  QUIZ_QUESTIONS,
} from '../data/fairgroundGamesData';
import type { MiniGameId } from '../types/nightWatch';

interface FairgroundGamesModalProps {
  activeGame: MiniGameId | null;
  onSelectGame: (game: MiniGameId) => void;
  onClose: () => void;
}

const BEST_STORAGE_KEYS: Record<MiniGameId, string> = {
  quiz: 'nightwatch.games.quiz.best',
  osint: 'nightwatch.games.osint.best',
  phish: 'nightwatch.games.phish.best',
};

function readBestScore(gameId: MiniGameId): number {
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEYS[gameId]);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(gameId: MiniGameId, nextBest: number) {
  try {
    window.localStorage.setItem(BEST_STORAGE_KEYS[gameId], String(nextBest));
  } catch {
    // Ignore private-mode storage restrictions cleanly.
  }
}

const GAME_META: Record<MiniGameId, { tab: string; title: string; subtitle: string; maxScore: number }> = {
  quiz: {
    tab: 'Quiz',
    title: 'Cybersecurity Quiz',
    subtitle: '8 standard security fundamentals with instant explanations',
    maxScore: QUIZ_QUESTIONS.length,
  },
  osint: {
    tab: 'OSINT',
    title: 'OSINT Challenge',
    subtitle: '3 Kerala landmark geolocation rounds with progressive hints',
    maxScore: OSINT_ROUNDS.length,
  },
  phish: {
    tab: 'Spot the Phish',
    title: 'Spot the Phish',
    subtitle: 'Inspect 6 inbox dispatches for domain, auth, and link signals',
    maxScore: PHISH_CASES.length,
  },
};

export const FairgroundGamesModal: React.FC<FairgroundGamesModalProps> = ({
  activeGame,
  onSelectGame,
  onClose,
}) => {
  const [bestScores, setBestScores] = useState<Record<MiniGameId, number>>(() => ({
    quiz: readBestScore('quiz'),
    osint: readBestScore('osint'),
    phish: readBestScore('phish'),
  }));

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // OSINT state
  const [osintIndex, setOsintIndex] = useState(0);
  const [osintInput, setOsintInput] = useState('');
  const [osintHintsShown, setOsintHintsShown] = useState(0);
  const [osintSubmitted, setOsintSubmitted] = useState<'correct' | 'wrong' | null>(null);
  const [osintScore, setOsintScore] = useState(0);
  const [osintDone, setOsintDone] = useState(false);

  // Phish state
  const [phishIndex, setPhishIndex] = useState(0);
  const [phishChoice, setPhishChoice] = useState<'phish' | 'legit' | null>(null);
  const [phishScore, setPhishScore] = useState(0);
  const [phishDone, setPhishDone] = useState(false);

  const commitBestScore = useCallback((gameId: MiniGameId, candidate: number) => {
    setBestScores((prev) => {
      if (candidate <= prev[gameId]) return prev;
      saveBestScore(gameId, candidate);
      return { ...prev, [gameId]: candidate };
    });
  }, []);

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  const resetOsint = () => {
    setOsintIndex(0);
    setOsintInput('');
    setOsintHintsShown(0);
    setOsintSubmitted(null);
    setOsintScore(0);
    setOsintDone(false);
  };

  const resetPhish = () => {
    setPhishIndex(0);
    setPhishChoice(null);
    setPhishScore(0);
    setPhishDone(false);
  };

  useEffect(() => {
    if (!activeGame) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGame, onClose]);

  if (!activeGame) return null;

  const meta = GAME_META[activeGame];
  const currentScore =
    activeGame === 'quiz' ? quizScore : activeGame === 'osint' ? osintScore : phishScore;
  const bestScore = bestScores[activeGame];

  const handleQuizPick = (optIdx: number) => {
    if (quizSelected !== null) return;
    setQuizSelected(optIdx);
    const q = QUIZ_QUESTIONS[quizIndex];
    if (optIdx === q.correctIndex) {
      const nextScore = quizScore + 1;
      setQuizScore(nextScore);
      commitBestScore('quiz', nextScore);
    }
  };

  const handleQuizNext = () => {
    if (quizIndex + 1 >= QUIZ_QUESTIONS.length) {
      commitBestScore('quiz', quizScore);
      setQuizDone(true);
    } else {
      setQuizIndex((i) => i + 1);
      setQuizSelected(null);
    }
  };

  const handleOsintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (osintSubmitted !== null || !osintInput.trim()) return;
    const round = OSINT_ROUNDS[osintIndex];
    const ok = isOsintAnswerCorrect(round, osintInput);
    setOsintSubmitted(ok ? 'correct' : 'wrong');
    if (ok) {
      const nextScore = osintScore + 1;
      setOsintScore(nextScore);
      commitBestScore('osint', nextScore);
    }
  };

  const handleOsintNext = () => {
    if (osintIndex + 1 >= OSINT_ROUNDS.length) {
      commitBestScore('osint', osintScore);
      setOsintDone(true);
    } else {
      setOsintIndex((i) => i + 1);
      setOsintInput('');
      setOsintHintsShown(0);
      setOsintSubmitted(null);
    }
  };

  const handlePhishPick = (verdict: 'phish' | 'legit') => {
    if (phishChoice !== null) return;
    setPhishChoice(verdict);
    const current = PHISH_CASES[phishIndex];
    if (verdict === current.verdict) {
      const nextScore = phishScore + 1;
      setPhishScore(nextScore);
      commitBestScore('phish', nextScore);
    }
  };

  const handlePhishNext = () => {
    if (phishIndex + 1 >= PHISH_CASES.length) {
      commitBestScore('phish', phishScore);
      setPhishDone(true);
    } else {
      setPhishIndex((i) => i + 1);
      setPhishChoice(null);
    }
  };

  const q = QUIZ_QUESTIONS[quizIndex];
  const osintRound = OSINT_ROUNDS[osintIndex];
  const phishCase = PHISH_CASES[phishIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fairground-game-title"
      data-fairground-modal={activeGame}
      className="fixed inset-0 z-[405] flex items-center justify-center p-4 bg-paper/30"
      onClick={onClose}
    >
      <div
        className="nw-panel-surface rounded-[8px] border-t-2 border-t-practical max-w-2xl w-full p-4 md:p-6 space-y-4 max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-4 h-4 text-practical shrink-0" aria-hidden="true" />
            <span className="nw-hud-label text-practical">SOUTH BANK // FAIRGROUND</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mini-game"
            className="nw-btn nw-btn--quiet px-2.5 min-h-[44px] sm:min-h-[36px]"
          >
            <span className="font-mono text-xs">CLOSE</span>
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Game tabs */}
        <div role="tablist" aria-label="Fairground mini-games" className="grid grid-cols-3 gap-2">
          {(['quiz', 'osint', 'phish'] as MiniGameId[]).map((gid) => {
            const active = activeGame === gid;
            return (
              <button
                key={gid}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectGame(gid)}
                className={`nw-btn px-2 min-h-[44px] justify-center font-mono text-[11px] sm:text-xs whitespace-nowrap ${
                  active ? 'nw-btn--primary' : 'nw-btn--quiet'
                }`}
              >
                {GAME_META[gid].tab}
              </button>
            );
          })}
        </div>

        {/* Title & running/best score */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="fairground-game-title" className="text-xl font-bold text-ink font-display">
              {meta.title}
            </h2>
            <p className="text-xs text-muted mt-0.5">{meta.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="nw-hud-label px-2.5 py-1.5 rounded-card border border-rule bg-paper/55 text-ink">
              Score {currentScore}/{meta.maxScore}
            </span>
            <span
              data-best-score={bestScore}
              className="nw-hud-label inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-card border border-practical/50 bg-practical/10 text-practical"
            >
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Best {bestScore}/{meta.maxScore}
              </span>
            </span>
          </div>
        </div>

        {/* 1. Cybersecurity Quiz */}
        {activeGame === 'quiz' && (
          <div className="space-y-4">
            {quizDone ? (
              <div className="rounded-card border border-rule bg-paper/45 p-5 space-y-3">
                <p className="nw-eyebrow text-practical">Quiz complete</p>
                <p className="text-lg font-bold text-ink font-display">
                  Final score: {quizScore} of {QUIZ_QUESTIONS.length}
                </p>
                <p className="text-sm text-muted">
                  Best recorded score on this browser: {Math.max(bestScores.quiz, quizScore)}/
                  {QUIZ_QUESTIONS.length}.
                </p>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="nw-btn nw-btn--primary px-4 min-h-[48px]"
                >
                  Play Quiz Again
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-muted">
                  <span>
                    Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}
                  </span>
                  <span className="text-practical uppercase tracking-wider">{q.topic}</span>
                </div>
                <p className="text-[15px] font-medium text-ink leading-relaxed">{q.question}</p>

                <div className="grid gap-2">
                  {q.options.map((opt, idx) => {
                    const picked = quizSelected === idx;
                    const isCorrect = idx === q.correctIndex;
                    let stateCls = 'nw-btn--quiet text-ink';
                    if (quizSelected !== null) {
                      if (isCorrect) {
                        stateCls = 'border-accent bg-accent/15 text-ink';
                      } else if (picked) {
                        stateCls = 'border-alert bg-alert/15 text-ink';
                      } else {
                        stateCls = 'border-rule bg-paper/35 text-muted';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={quizSelected !== null}
                        onClick={() => handleQuizPick(idx)}
                        className={`nw-btn w-full justify-start text-left px-3.5 py-2.5 min-h-[48px] text-[13px] leading-snug ${stateCls}`}
                      >
                        <span className="font-mono text-xs text-practical mr-2 shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {quizSelected !== null && (
                  <div className="rounded-card border border-rule bg-paper/55 p-3.5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      {quizSelected === q.correctIndex ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-accent" aria-hidden="true" />
                          <span className="text-accent font-semibold">Correct</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-4 h-4 text-practical" aria-hidden="true" />
                          <span className="text-practical font-semibold">
                            Correct answer: {String.fromCharCode(65 + q.correctIndex)}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-[13px] text-ink/90 leading-relaxed">{q.explanation}</p>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleQuizNext}
                        className="nw-btn nw-btn--primary px-4 min-h-[44px]"
                      >
                        {quizIndex + 1 >= QUIZ_QUESTIONS.length ? 'Finish Quiz' : 'Next Question'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. OSINT Challenge */}
        {activeGame === 'osint' && (
          <div className="space-y-4">
            {osintDone ? (
              <div className="rounded-card border border-rule bg-paper/45 p-5 space-y-3">
                <p className="nw-eyebrow text-practical">Challenge complete</p>
                <p className="text-lg font-bold text-ink font-display">
                  Final score: {osintScore} of {OSINT_ROUNDS.length}
                </p>
                <p className="text-sm text-muted">
                  Best recorded score on this browser: {Math.max(bestScores.osint, osintScore)}/
                  {OSINT_ROUNDS.length}.
                </p>
                <button
                  type="button"
                  onClick={resetOsint}
                  className="nw-btn nw-btn--primary px-4 min-h-[48px]"
                >
                  Replay OSINT Challenge
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-muted">
                  <span>{osintRound.title}</span>
                  <span>
                    {osintIndex + 1} / {OSINT_ROUNDS.length}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="overflow-hidden rounded-card border border-rule bg-paper/40">
                    <img
                      src={osintRound.imageSrc}
                      alt={osintRound.imageAlt}
                      className="w-full max-h-[240px] object-cover block"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted">
                    <span>
                      Photo: {osintRound.photoCredit} ({osintRound.photoLicense})
                    </span>
                    <a
                      href={osintRound.photoSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-practical hover:underline"
                    >
                      <span>Wikimedia Commons</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="rounded-card border border-rule bg-paper/45 p-3 space-y-1">
                  <p className="text-xs font-mono text-practical uppercase">Clue</p>
                  <p className="text-[13px] text-muted">{osintRound.clue}</p>
                  <p className="text-[14px] font-medium text-ink pt-1">{osintRound.prompt}</p>
                </div>

                {osintHintsShown > 0 && (
                  <div className="space-y-1.5">
                    {osintRound.hints.slice(0, osintHintsShown).map((hintText, idx) => (
                      <p
                        key={idx}
                        className="text-xs font-mono text-practical bg-practical/10 border border-practical/30 rounded-card px-3 py-2"
                      >
                        {hintText}
                      </p>
                    ))}
                  </div>
                )}

                {osintSubmitted === null ? (
                  <form onSubmit={handleOsintSubmit} className="space-y-2.5">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <label htmlFor="osint-answer-input" className="visually-hidden">
                        Your answer
                      </label>
                      <input
                        id="osint-answer-input"
                        type="text"
                        value={osintInput}
                        onChange={(e) => setOsintInput(e.target.value)}
                        placeholder="Type landmark or structure name…"
                        autoComplete="off"
                        className="flex-1 min-h-[48px] px-3 rounded-card border border-rule bg-paper/75 text-sm text-ink placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-focus"
                      />
                      <button
                        type="submit"
                        disabled={!osintInput.trim()}
                        className="nw-btn nw-btn--primary px-4 min-h-[48px] justify-center disabled:opacity-45"
                      >
                        Check Answer
                      </button>
                    </div>
                    {osintHintsShown < osintRound.hints.length && (
                      <button
                        type="button"
                        onClick={() => setOsintHintsShown((h) => Math.min(2, h + 1))}
                        className="nw-btn nw-btn--quiet px-3 min-h-[44px] text-xs"
                      >
                        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Show Hint {osintHintsShown + 1}</span>
                      </button>
                    )}
                  </form>
                ) : (
                  <div className="rounded-card border border-rule bg-paper/55 p-3.5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      {osintSubmitted === 'correct' ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-accent" aria-hidden="true" />
                          <span className="text-accent font-semibold">
                            Matched: {osintRound.answerLabel}
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-4 h-4 text-practical" aria-hidden="true" />
                          <span className="text-practical font-semibold">
                            Answer: {osintRound.answerLabel}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-[13px] text-ink/90 leading-relaxed">{osintRound.takeaway}</p>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleOsintNext}
                        className="nw-btn nw-btn--primary px-4 min-h-[44px]"
                      >
                        {osintIndex + 1 >= OSINT_ROUNDS.length ? 'Finish Challenge' : 'Next Round'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 3. Spot the Phish */}
        {activeGame === 'phish' && (
          <div className="space-y-4">
            {phishDone ? (
              <div className="rounded-card border border-rule bg-paper/45 p-5 space-y-3">
                <p className="nw-eyebrow text-practical">Triage complete</p>
                <p className="text-lg font-bold text-ink font-display">
                  Final score: {phishScore} of {PHISH_CASES.length}
                </p>
                <p className="text-sm text-muted">
                  Best recorded score on this browser: {Math.max(bestScores.phish, phishScore)}/
                  {PHISH_CASES.length}.
                </p>
                <button
                  type="button"
                  onClick={resetPhish}
                  className="nw-btn nw-btn--primary px-4 min-h-[48px]"
                >
                  Inspect Inbox Again
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-muted">
                  <span>
                    Dispatch {phishIndex + 1} of {PHISH_CASES.length}
                  </span>
                  <span className="text-practical">{phishCase.authBadge}</span>
                </div>

                {/* Email inspection card */}
                <div className="rounded-card border border-rule bg-paper/55 p-3.5 space-y-2 text-[13px]">
                  <div className="grid grid-cols-[68px_1fr] gap-x-2 gap-y-1 text-xs font-mono">
                    <span className="text-muted">From</span>
                    <span className="text-ink break-all">
                      {phishCase.senderDisplay} &lt;{phishCase.senderEmail}&gt;
                    </span>
                    <span className="text-muted">Reply-To</span>
                    <span className="text-ink break-all">{phishCase.replyTo}</span>
                    <span className="text-muted">Subject</span>
                    <span className="text-practical font-medium">{phishCase.subject}</span>
                    {phishCase.attachment && (
                      <>
                        <span className="text-muted">File</span>
                        <span className="text-ink">{phishCase.attachment}</span>
                      </>
                    )}
                    <span className="text-muted">Target</span>
                    <span className="text-muted break-all">{phishCase.ctaUrl}</span>
                  </div>
                  <p className="text-ink/90 leading-relaxed pt-2 border-t border-rule/70">
                    {phishCase.preview}
                  </p>
                </div>

                {phishChoice === null ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePhishPick('phish')}
                      className="nw-btn nw-btn--quiet px-4 min-h-[48px] justify-center border-alert/45 hover:border-alert text-ink"
                    >
                      <ShieldAlert className="w-4 h-4 text-practical shrink-0" aria-hidden="true" />
                      <span>Flag as Phish</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePhishPick('legit')}
                      className="nw-btn nw-btn--quiet px-4 min-h-[48px] justify-center border-accent/45 hover:border-accent text-ink"
                    >
                      <ShieldCheck className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                      <span>Mark Legitimate</span>
                    </button>
                  </div>
                ) : (
                  <div className="rounded-card border border-rule bg-paper/55 p-3.5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      {phishChoice === phishCase.verdict ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-accent" aria-hidden="true" />
                          <span className="text-accent font-semibold">
                            Correct ({phishCase.verdict === 'phish' ? 'Phishing lure' : 'Legitimate alert'})
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-4 h-4 text-practical" aria-hidden="true" />
                          <span className="text-practical font-semibold">
                            Actually {phishCase.verdict === 'phish' ? 'a Phishing lure' : 'Legitimate'}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-[13px] text-ink/90 leading-relaxed">{phishCase.signalSummary}</p>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handlePhishNext}
                        className="nw-btn nw-btn--primary px-4 min-h-[44px]"
                      >
                        {phishIndex + 1 >= PHISH_CASES.length ? 'Finish Triage' : 'Next Dispatch'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
