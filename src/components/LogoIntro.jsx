import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import styles from './LogoIntro.module.css';

const SESSION_KEY = 'ttt_intro_seen';
const VIDEO_SRC = '/assets/videos/intro.MP4';
const LOAD_TIMEOUT_MS = 10000;
const MIN_PLAYBACK_TIMEOUT_MS = 18000;
const FADE_DURATION_MS = 380;

function readSessionSeen() {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markSessionSeen() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Ignore storage access errors safely (e.g. restricted privacy modes)
  }
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getInitialShouldShow() {
  if (typeof window === 'undefined') return false;
  if (prefersReducedMotion()) return false;
  return !readSessionSeen();
}

export default function LogoIntro() {
  const { t } = useLanguage();
  // stage: 'playing' | 'exiting' | 'hidden'
  const [stage, setStage] = useState(() => (getInitialShouldShow() ? 'playing' : 'hidden'));

  const videoRef = useRef(null);
  const hasStartedPlayingRef = useRef(false);
  const exitingRef = useRef(false);
  const fadeTimerRef = useRef(null);
  const loadTimerRef = useRef(null);
  const maxTimerRef = useRef(null);

  const clearAllTimers = useCallback(() => {
    if (loadTimerRef.current) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    if (maxTimerRef.current) {
      window.clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
    if (fadeTimerRef.current) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const dismissImmediate = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    markSessionSeen();
    clearAllTimers();
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    setStage('hidden');
  }, [clearAllTimers]);

  const dismissSmooth = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    markSessionSeen();
    if (loadTimerRef.current) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    if (maxTimerRef.current) {
      window.clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    setStage('exiting');
    fadeTimerRef.current = window.setTimeout(() => {
      setStage('hidden');
    }, FADE_DURATION_MS);
  }, []);

  const isVisible = stage !== 'hidden';

  // Lock body scroll only while the intro overlay is visible
  useEffect(() => {
    if (!isVisible) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isVisible]);

  useEffect(() => {
    if (stage === 'hidden') return undefined;

    let cancelled = false;

    // Record once per browser session so refreshes and route changes never replay
    markSessionSeen();

    // Deterministic playback sequence (no competing autoPlay attribute):
    // 1. Attempt unmuted playback with original audio track enabled.
    // 2. If rejected by browser autoplay policy, automatically retry muted.
    const video = videoRef.current;
    if (video) {
      video.playbackRate = 1;
      const startPlayback = async () => {
        try {
          video.defaultMuted = false;
          video.muted = false;
          video.volume = 1;
          await video.play();
          if (cancelled) return;
          if (video.paused) {
            throw new Error('Unmuted playback did not start');
          }
        } catch {
          if (cancelled) return;
          try {
            video.defaultMuted = true;
            video.muted = true;
            await video.play();
          } catch {
            if (!cancelled) {
              dismissImmediate();
            }
          }
        }
      };
      startPlayback();
    }

    // Fail-safe load timeout: reveal site if the video never starts playing
    if (!hasStartedPlayingRef.current) {
      loadTimerRef.current = window.setTimeout(() => {
        if (!hasStartedPlayingRef.current) {
          dismissImmediate();
        }
      }, LOAD_TIMEOUT_MS);
    }

    // Watch dynamic prefers-reduced-motion changes
    const motionQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    const handleMotionChange = (e) => {
      if (e.matches) dismissImmediate();
    };
    motionQuery?.addEventListener?.('change', handleMotionChange);

    return () => {
      cancelled = true;
      motionQuery?.removeEventListener?.('change', handleMotionChange);
      clearAllTimers();
    };
    // Run once when overlay mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlaying = () => {
    hasStartedPlayingRef.current = true;
    if (loadTimerRef.current) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    // Arm stall watchdog relative to playback start (never cuts off a healthy full play)
    if (!maxTimerRef.current) {
      const video = videoRef.current;
      const durMs =
        video && Number.isFinite(video.duration) && video.duration > 0
          ? video.duration * 1000
          : 8000;
      maxTimerRef.current = window.setTimeout(() => {
        dismissSmooth();
      }, Math.max(MIN_PLAYBACK_TIMEOUT_MS, durMs + 8000));
    }
  };

  if (stage === 'hidden') return null;

  return (
    <div
      className={`${styles.overlay} ${stage === 'exiting' ? styles.overlayExiting : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.intro.dialogLabel}
    >
      <video
        ref={videoRef}
        className={styles.video}
        src={VIDEO_SRC}
        width={720}
        height={1280}
        playsInline
        preload="auto"
        disablePictureInPicture
        onPlaying={handlePlaying}
        onEnded={dismissSmooth}
        onError={dismissImmediate}
        aria-label={t.intro.dialogLabel}
      />
    </div>
  );
}
