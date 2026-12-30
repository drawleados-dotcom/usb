"use client";

import { useEffect, useRef, useState } from "react";

const MAX_SECONDS = 60;
/** Chrome and Firefox record WebM, Safari records MP4. */
const formats = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
/** Loudest moment below this counts as silence. */
const SILENCE = 0.01;

const failures: Record<string, string> = {
  NotAllowedError: "Microphone access is blocked. Allow it in your browser’s site settings, then try again.",
  SecurityError: "Microphone access is blocked. Allow it in your browser’s site settings, then try again.",
  NotFoundError: "No microphone was found. Connect one, or enter the details manually.",
  NotReadableError: "Your microphone is being used by another app. Close it, then try again.",
};
const UNSUPPORTED = "Voice recording isn’t supported in this browser. Try another one, or enter the details manually.";
const NOTHING_HEARD = "We couldn’t hear anything. Check your microphone and try again.";

type Session = { recorder: MediaRecorder; stream: MediaStream; audio?: AudioContext; timer?: number; cancelled: boolean };

type Handlers = { onAudio: (audio: Blob) => void; onError: (message: string) => void };

/** Records one spoken message. Not tied to a calculator, so any form can use it. */
export function useRecorder({ onAudio, onError }: Handlers) {
  const [state, setState] = useState<"idle" | "starting" | "recording">("idle");
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const session = useRef<Session | null>(null);
  const alive = useRef(true);

  function release(current: Session) {
    window.clearInterval(current.timer);
    current.stream.getTracks().forEach((track) => track.stop());
    current.audio?.close().catch(() => {});
    if (session.current === current) session.current = null;
  }

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      const current = session.current;
      if (!current) return;
      current.cancelled = true;
      if (current.recorder.state !== "inactive") current.recorder.stop();
      release(current);
    };
  }, []);

  async function start() {
    if (state !== "idle") return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return onError(UNSUPPORTED);
    setState("starting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (error) {
      setState("idle");
      return onError(failures[(error as DOMException).name] ?? "The microphone couldn’t be started. Please try again.");
    }
    if (!alive.current) return stream.getTracks().forEach((track) => track.stop());

    const mimeType = formats.find((format) => MediaRecorder.isTypeSupported(format));
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 64_000 });
    } catch {
      stream.getTracks().forEach((track) => track.stop());
      setState("idle");
      return onError(UNSUPPORTED);
    }

    const current: Session = { recorder, stream, cancelled: false };
    session.current = current;
    const chunks: Blob[] = [];
    let loudest = 0;
    let measured = false;
    let failed = false;

    // The level meter is a bonus. Recording carries on without it.
    let analyser: AnalyserNode | undefined;
    try {
      current.audio = new AudioContext();
      analyser = current.audio.createAnalyser();
      current.audio.createMediaStreamSource(stream).connect(analyser);
    } catch {}
    const samples = new Uint8Array(analyser?.fftSize ?? 0);

    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onerror = () => {
      failed = true;
      if (recorder.state !== "inactive") recorder.stop();
    };
    recorder.onstop = () => {
      release(current);
      if (!alive.current) return;
      setState("idle");
      setLevel(0);
      if (current.cancelled) return;
      const audio = new Blob(chunks, { type: recorder.mimeType || mimeType });
      if (failed) onError("The recording stopped unexpectedly. Please try again.");
      else if (audio.size < 1000 || (measured && loudest < SILENCE)) onError(NOTHING_HEARD);
      else onAudio(audio);
    };

    const started = Date.now();
    setSeconds(0);
    current.timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - started) / 1000);
      setSeconds(elapsed);
      if (analyser && current.audio?.state === "running") {
        analyser.getByteTimeDomainData(samples);
        const peak = samples.reduce((max, sample) => Math.max(max, Math.abs(sample - 128) / 128), 0);
        measured = true;
        loudest = Math.max(loudest, peak);
        setLevel(peak);
      }
      if (elapsed >= MAX_SECONDS && recorder.state !== "inactive") recorder.stop();
    }, 100);
    recorder.start(1000);
    setState("recording");
  }

  const finish = (cancelled: boolean) => {
    const current = session.current;
    if (!current || current.recorder.state === "inactive") return;
    current.cancelled = cancelled;
    current.recorder.stop();
  };

  return { state, seconds, level, maxSeconds: MAX_SECONDS, start, stop: () => finish(false), cancel: () => finish(true) };
}
