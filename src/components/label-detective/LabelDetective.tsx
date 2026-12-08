'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
import { checklistPlainText } from '@/lib/label-detective/content';
import { downloadChecklist } from '@/lib/label-detective/checklistImage';
import { continueLabel, initialState, reduce, type GameAction } from '@/lib/label-detective/game';
import { DetectiveNotebook } from './DetectiveNotebook';

export function LabelDetective() {
  const [state, dispatch] = useReducer(reduce, undefined, initialState);
  const [copyStatus, setCopyStatus] = useState('');
  const audio = useRef<AudioContext | null>(null);
  const skipFocus = useRef(true);

  useEffect(() => {
    if (skipFocus.current) {
      skipFocus.current = false;
      return;
    }
    document.querySelector<HTMLElement>('[data-ld-focus="true"]')?.focus();
  }, [state.stage, state.caseIndex, state.questionIndex, state.choiceId]);

  useEffect(() => {
    return () => {
      void audio.current?.close();
    };
  }, []);

  function blip(kind: 'tap' | 'stamp') {
    const Context = window.AudioContext;
    if (!Context) return;
    try {
      if (!audio.current) audio.current = new Context();
      const ctx = audio.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const start = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(kind === 'stamp' ? 180 : 520, start);
      if (kind === 'tap') osc.frequency.exponentialRampToValueAtTime(340, start + 0.12);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.045, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + (kind === 'stamp' ? 0.28 : 0.16));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    } catch {
      /* Sound is optional. A blocked audio context just stays quiet. */
    }
  }

  function onAction(action: GameAction) {
    if (action.type === 'sound') {
      const turningOn = !state.sound;
      dispatch(action);
      if (turningOn) blip('tap');
      return;
    }
    if (state.sound && (action.type === 'choose' || action.type === 'continue')) {
      const filing = action.type === 'continue' && continueLabel(state) !== 'Next line';
      blip(filing ? 'stamp' : 'tap');
    }
    if (action.type !== 'choose') setCopyStatus('');
    dispatch(action);
  }

  async function onCopy() {
    const text = checklistPlainText();
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('Copied the checklist.');
      return;
    } catch {
      /* Some browsers only allow the older selection copy from a tap. */
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '0';
      area.style.left = '0';
      area.style.width = '1px';
      area.style.height = '1px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.focus();
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      setCopyStatus(copied ? 'Copied the checklist.' : 'Select the checklist and copy it from the page.');
    } catch {
      setCopyStatus('Select the checklist and copy it from the page.');
    }
  }

  async function onSave() {
    const saved = await downloadChecklist();
    setCopyStatus(saved ? 'Saved the checklist image.' : 'Could not make the image. Copy the text instead.');
  }

  return (
    <DetectiveNotebook
      state={state}
      onAction={onAction}
      copyStatus={copyStatus}
      onCopy={() => {
        void onCopy();
      }}
      onSave={() => {
        void onSave();
      }}
    />
  );
}
