"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type RefObject,
} from "react";

type DialogApi = {
  open: (trigger?: HTMLElement | null) => void;
  close: () => void;
};

/**
 * Native <dialog> with showModal(): focus trap, Escape closes, returns focus.
 * Returns the ref as the first tuple element so JSX can use `ref={dialogRef}`
 * without reading a nested `.ref` during render (react-hooks/refs).
 */
export function useDialog(): [RefObject<HTMLDialogElement | null>, DialogApi] {
  const ref = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const open = useCallback((trigger?: HTMLElement | null) => {
    triggerRef.current = trigger ?? (document.activeElement as HTMLElement);
    const el = ref.current;
    if (!el) return;
    if (!el.open) el.showModal();
  }, []);

  const close = useCallback(() => {
    const el = ref.current;
    if (!el?.open) return;
    el.close();
    triggerRef.current?.focus?.();
    triggerRef.current = null;
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onClose = () => {
      triggerRef.current?.focus?.();
      triggerRef.current = null;
    };
    el.addEventListener("close", onClose);
    return () => el.removeEventListener("close", onClose);
  }, []);

  const api = useMemo(() => ({ open, close }), [open, close]);
  return [ref, api];
}
