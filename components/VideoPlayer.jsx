"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const words = (s) => s.split(/\s+/).filter(Boolean).length;

// timing from the narration: ~2.5 words per second plus a short pause
export function buildTimeline(SCENES) {
for (const s of SCENES) {
  const total = s.narration.reduce((a, x) => a + words(x), 0);
  s.speech = (total / 2.5) * 1000;
  s.dur = Math.max(6000, s.speech + 1600);
  let acc = 0;
  s.cues = s.narration.map((x) => {
    const start = 400 + (acc / total) * s.speech;
    acc += words(x);
    return start;
  });
}
const STARTS = SCENES.reduce((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].dur], []);
const TOTAL = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].dur;
return { STARTS, TOTAL };
}
const mmss = (ms) => {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};
const sceneAtIn = (SCENES, STARTS, t) => {
  let i = 0;
  for (let k = 0; k < SCENES.length; k++) if (t >= STARTS[k]) i = k;
  return i;
};
const cueAtIn = (SCENES, i, localMs) => {
  let c = 0;
  SCENES[i].cues.forEach((s, k) => {
    if (localMs >= s - 200) c = k;
  });
  return c;
};

function pickVoice() {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const vs = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
  const pref = ["Samantha", "Google US English", "Microsoft Aria", "Microsoft Jenny", "Daniel", "Karen", "Alex", "Google UK English Female"];
  for (const n of pref) {
    const v = vs.find((x) => x.name.includes(n));
    if (v) return v;
  }
  return vs[0] || null;
}

// ================= player =================
export default function VideoPlayer({ scenes: SCENES, renderVisual, label, defs, mobileViewBox = "0 20 770 650" }) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(max-width: 760px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener ? mq.addEventListener("change", on) : mq.addListener(on);
    return () => (mq.removeEventListener ? mq.removeEventListener("change", on) : mq.removeListener(on));
  }, []);
  const { STARTS, TOTAL } = useMemo(() => buildTimeline(SCENES), [SCENES]);
  const sceneAt = (x) => sceneAtIn(SCENES, STARTS, x);
  const cueAt = (i, ms) => cueAtIn(SCENES, i, ms);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [started, setStarted] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [canSpeak, setCanSpeak] = useState(false);
  const last = useRef(0);
  const frame = useRef(0);
  const box = useRef(null);
  const speechDone = useRef(true);
  const holdSince = useRef(0);
  // which sentence the voice is speaking right now, and where the clock should catch up to
  const spoken = useRef({ scene: -1, cue: -1 });
  const target = useRef(0);
  const gen = useRef(0); // ignores events of utterances that were cancelled
  const heard = useRef(false); // the browser's voice has started at least once
  const mute = useRef(false); // no voice ever started: play on the normal timing
  const voiceRef = useRef(true);
  const tRef = useRef(0);
  tRef.current = t;
  voiceRef.current = voiceOn && canSpeak;

  useEffect(() => {
    const ok = typeof window !== "undefined" && "speechSynthesis" in window;
    setCanSpeak(ok);
    if (ok) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
    return () => ok && window.speechSynthesis.cancel();
  }, []);

  const stopSpeech = () => {
    gen.current++;
    spoken.current = { scene: -1, cue: -1 };
    target.current = 0;
    if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    speechDone.current = true;
  };

  const speakFrom = useCallback(
    (i, cue) => {
      if (!voiceRef.current) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const voice = pickVoice();
      const lines = SCENES[i].narration.slice(cue);
      if (!lines.length) return;
      speechDone.current = false;
      holdSince.current = 0;
      spoken.current = { scene: i, cue: cue - 1 };
      target.current = 0;
      const my = ++gen.current;
      lines.forEach((line, k) => {
        const u = new SpeechSynthesisUtterance(line.replace(/·/g, ","));
        if (voice) u.voice = voice;
        u.lang = (voice && voice.lang) || "en-US";
        u.rate = Math.min(1.6, 1.0 * speed);
        // when a sentence starts, the picture moves to that sentence
        u.onstart = () => {
          if (my !== gen.current) return;
          heard.current = true;
          mute.current = false;
          spoken.current = { scene: i, cue: cue + k };
          holdSince.current = 0;
          const goal = STARTS[i] + SCENES[i].cues[cue + k];
          target.current = goal;
          // far behind: jump most of the way, then glide the last part
          setT((v) => (sceneAt(v) === i && goal - v > 900 ? goal - 300 : v));
        };
        if (k === lines.length - 1) {
          const done = () => {
            if (my !== gen.current) return;
            speechDone.current = true;
            holdSince.current = 0;
            // voice finished early: move on to the end of the scene quickly instead of waiting in silence
            target.current = STARTS[i] + SCENES[i].dur - 700;
          };
          u.onend = done;
          u.onerror = done;
        }
        synth.speak(u);
      });
    },
    [speed]
  );

  // animation clock; waits at the end of a scene while the narrator is still speaking
  useEffect(() => {
    if (!playing) return undefined;
    last.current = performance.now();
    const tick = (now) => {
      const dt = (now - last.current) * speed;
      last.current = now;
      setT((v) => {
        const i = sceneAt(v);
        const end = STARTS[i] + SCENES[i].dur;
        const voice = voiceRef.current && !mute.current;
        // catch up smoothly (4x) when the voice is ahead of the picture
        const fast = voice && target.current > v + 40 && sceneAt(target.current) === i;
        let n = v + dt * (fast ? 4 : 1);
        if (fast && n > target.current) n = Math.max(v, target.current);
        if (voice) {
          // the picture may not run ahead of the voice: wait at the next sentence until it is spoken
          let limit = Infinity;
          const sp = spoken.current;
          if (sp.scene === i) {
            const next = sp.cue + 1;
            if (next < SCENES[i].cues.length) limit = STARTS[i] + SCENES[i].cues[next] - 210;
            else if (!speechDone.current) limit = end - 1;
          } else if (!speechDone.current) limit = end - 1;
          if (n > limit) {
            if (!holdSince.current) holdSince.current = now;
            if (!heard.current && now - holdSince.current > 2500) mute.current = true;
            else if (now - holdSince.current < 15000) n = Math.max(v, limit);
          }
        }
        if (n >= TOTAL) {
          setPlaying(false);
          return TOTAL;
        }
        return n;
      });
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [playing, speed]);

  const idx = sceneAt(t);
  const scene = SCENES[idx];
  const localMs = t - STARTS[idx];
  const local = clamp(localMs / scene.dur);
  const timedCue = cueAt(idx, localMs);
  const sp = spoken.current;
  const synced = playing && voiceOn && canSpeak && !mute.current && sp.scene === idx;
  const cue = synced && sp.cue >= 0 ? sp.cue : timedCue;

  // narration follows the scene
  const lastSpoken = useRef(-1);
  useEffect(() => {
    if (!playing || !voiceOn || !canSpeak) return;
    if (lastSpoken.current !== idx) {
      lastSpoken.current = idx;
      speakFrom(idx, cueAt(idx, tRef.current - STARTS[idx]));
    }
  }, [idx, playing, voiceOn, canSpeak, speakFrom]);

  const play = useCallback(() => {
    setStarted(true);
    const from = tRef.current >= TOTAL ? 0 : tRef.current;
    setT(from);
    const i = sceneAt(from);
    lastSpoken.current = i;
    if (voiceRef.current) speakFrom(i, cueAt(i, from - STARTS[i]));
    setPlaying(true);
  }, [speakFrom]);

  const pause = useCallback(() => {
    setPlaying(false);
    stopSpeech();
  }, []);

  const seek = useCallback(
    (ms) => {
      setStarted(true);
      const v = clamp(ms, 0, TOTAL);
      setT(v);
      const i = sceneAt(v);
      lastSpoken.current = i;
      stopSpeech();
      if (playing && voiceRef.current) speakFrom(i, cueAt(i, v - STARTS[i]));
    },
    [playing, speakFrom]
  );

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    voiceRef.current = next && canSpeak;
    if (!next) stopSpeech();
    else if (playing) {
      const i = sceneAt(tRef.current);
      speakFrom(i, cueAt(i, tRef.current - STARTS[i]));
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (!box.current) return;
      const r = box.current.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      if (e.key === " ") {
        e.preventDefault();
        playing ? pause() : play();
      } else if (e.key === "ArrowRight") seek(tRef.current + 5000);
      else if (e.key === "ArrowLeft") seek(tRef.current - 5000);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing, play, pause, seek]);

  const out = useMemo(() => scene.render(local, t), [scene, local, t]);
  const fade = Math.min(ease(seg(local, 0, 0.05)), 1 - seg(local, 0.97, 1) * 0.6);

  const fullscreen = () => {
    const el = box.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen && document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  };

  return (
    <div className="sv-wrap">
      <div className="sv-player" ref={box}>
        <div className="sv-screen" data-scene={idx} data-timed-cue={timedCue} data-cue={cue} onClick={() => (playing ? pause() : play())}>
          <svg viewBox={narrow && mobileViewBox ? mobileViewBox : "0 0 1280 720"} className="sv-svg" role="img" aria-label={label}>
            <defs>
              <marker id="sv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M1 1L9 5L1 9z" fill="context-stroke" />
              </marker>
              {defs}
            </defs>
            <g style={{ opacity: fade }}>{renderVisual(out)}</g>
          </svg>
          <div className="sv-overlay" style={{ opacity: fade }}>
            {out.panel}
            {out.center}
          </div>
          <div className="sv-caption" style={{ opacity: synced ? 1 : Math.min(ease((localMs - SCENES[idx].cues[cue] + 250) / 350), 1 - seg(local, 0.985, 1)) }}>
            <span>{scene.narration[cue]}</span>
          </div>
          <div className="sv-chapter-tag">
            {idx + 1}/{SCENES.length} · {scene.chapter}
          </div>
          {!started && (
            <button className="sv-bigplay" onClick={(e) => { e.stopPropagation(); play(); }} aria-label="Play">
              <span />
              Play the narrated video · {mmss(TOTAL)}
            </button>
          )}
        </div>

        <div className="sv-subline" aria-live="polite">{scene.narration[cue]}</div>

        <div className="sv-controls">
          <button className="sv-ctl" onClick={() => (playing ? pause() : play())} aria-label={playing ? "Pause" : "Play"}>
            {playing ? (
              <svg viewBox="0 0 24 24" width="18" height="18"><rect x="5" y="4" width="5" height="16" rx="1" fill="currentColor" /><rect x="14" y="4" width="5" height="16" rx="1" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 4l14 8-14 8z" fill="currentColor" /></svg>
            )}
          </button>
          <button className="sv-ctl" onClick={() => seek(STARTS[Math.max(0, idx - (local < 0.1 ? 1 : 0))])} aria-label="Previous chapter">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor" /></svg>
          </button>
          <button className="sv-ctl" onClick={() => seek(STARTS[Math.min(SCENES.length - 1, idx + 1)])} aria-label="Next chapter">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor" /></svg>
          </button>
          <span className="sv-time">{mmss(t)} / {mmss(TOTAL)}</span>
          <div className="sv-scrub">
            <div className="sv-scrub-track">
              <div className="sv-scrub-fill" style={{ width: (t / TOTAL) * 100 + "%" }} />
              {STARTS.slice(1).map((s) => (
                <span key={s} className="sv-tick" style={{ left: (s / TOTAL) * 100 + "%" }} />
              ))}
            </div>
            <input type="range" min="0" max={TOTAL} step="50" value={t} onChange={(e) => seek(Number(e.target.value))} aria-label="Seek" />
          </div>
          {canSpeak && (
            <button className={"sv-ctl" + (voiceOn ? " is-on" : "")} onClick={toggleVoice} aria-label={voiceOn ? "Mute narration" : "Turn narration on"} title={voiceOn ? "Narration on" : "Narration off"}>
              {voiceOn ? (
                <svg viewBox="0 0 24 24" width="17" height="17"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" width="17" height="17"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              )}
            </button>
          )}
          <button className="sv-ctl sv-speed" onClick={() => setSpeed(speed === 1 ? 1.25 : speed === 1.25 ? 1.5 : speed === 1.5 ? 0.75 : 1)} aria-label="Playback speed">
            {speed}x
          </button>
          <button className="sv-ctl" onClick={fullscreen} aria-label="Full screen">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 9V4h5v2H6v3zM20 9V4h-5v2h3v3zM4 15v5h5v-2H6v-3zM20 15v5h-5v-2h3v-3z" fill="currentColor" /></svg>
          </button>
        </div>
      </div>

      <div className="sv-chapters">
        {SCENES.map((s, i) => (
          <button key={i} className={"sv-chapter" + (i === idx ? " is-active" : "") + (i < idx ? " is-done" : "")} onClick={() => seek(STARTS[i])}>
            <span className="sv-chapter-time">{mmss(STARTS[i])}</span>
            <span>{s.chapter}</span>
          </button>
        ))}
      </div>

      <details className="sv-transcript">
        <summary>Full transcript</summary>
        {SCENES.map((s, i) => (
          <p key={i}>
            <button className="sv-tr-time" onClick={() => seek(STARTS[i])}>{mmss(STARTS[i])}</button> <b>{s.chapter}.</b> {s.narration.join(" ")}
          </p>
        ))}
      </details>
    </div>
  );
}
