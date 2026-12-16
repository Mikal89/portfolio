import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

// Touch gestures for the iPhone and iPad home screen: press and hold, and pieces (stickers,
// sticky notes) that can be dragged anywhere on the screen and stay where they were dropped.

const HOLD_MS = 420;
const SLOP = 8; // px a finger may wander before a hold becomes a swipe

// Press and hold. onHold(element, event) fires once the finger has stayed put long enough;
// held() then answers true once, so the click that ends the press can be ignored.
export function useLongPress(onHold, { delay = HOLD_MS } = {}) {
  const state = useRef({ timer: 0, held: false, start: null });
  const latest = useRef(onHold);
  latest.current = onHold;
  useEffect(() => () => clearTimeout(state.current.timer), []);
  const cancel = () => { clearTimeout(state.current.timer); state.current.start = null; };
  const held = useCallback(() => {
    const value = state.current.held;
    state.current.held = false;
    return value;
  }, []);
  const props = {
    onPointerDown(event) {
      if (event.button !== 0) return;
      const el = event.currentTarget;
      const { clientX, clientY, pointerId, pointerType } = event;
      state.current.start = [clientX, clientY];
      state.current.held = false;
      clearTimeout(state.current.timer);
      state.current.timer = setTimeout(() => {
        state.current.held = true;
        latest.current?.(el, { clientX, clientY, pointerId, pointerType });
      }, delay);
    },
    onPointerMove(event) {
      const start = state.current.start;
      if (start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > SLOP) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    // The browser's own long-press menu (copy link, open in new tab) would cover the peek.
    onContextMenu: (event) => event.preventDefault(),
  };
  return { props, held };
}

// Where each movable piece has been dragged to: [dx, dy] px from its own spot.
const STORE_KEY = "ios-movable-v1";
let offsets = (() => {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
})();
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
const persist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(offsets)); } catch { /* storage unavailable */ } };
export const hasMoved = () => Object.keys(offsets).length > 0;
export const useAnyMoved = () => useSyncExternalStore(subscribe, hasMoved, () => false);
export function resetMoved() {
  offsets = {};
  persist();
  emit();
}

// Drag a piece anywhere on the visible home screen page (never under the dock). A tap that
// doesn't move still reaches the piece, so a sticker stays a link.
export function useMovable(id) {
  const ref = useRef(null);
  const offset = useSyncExternalStore(subscribe, () => offsets[id], () => undefined) || [0, 0];
  const [dragging, setDragging] = useState(false);
  const moved = useRef(false);

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    const el = ref.current;
    const screen = el.closest(".ios-home")?.getBoundingClientRect();
    if (!screen) return;
    const dock = document.querySelector(".ios-dock")?.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const floor = Math.min(screen.bottom, dock ? dock.top - 6 : screen.bottom);
    const [ox, oy] = offsets[id] || [0, 0];
    const d = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      // How far the piece may go each way and still be fully on screen.
      minX: screen.left + 4 - box.left,
      maxX: screen.right - 4 - box.right,
      minY: screen.top + 4 - box.top,
      maxY: floor - box.bottom,
      on: false,
    };
    moved.current = false;
    // A drag on the mouse would otherwise also page the home screen sideways.
    event.stopPropagation();
    const move = (e) => {
      if (e.pointerId !== d.pointerId) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.on && Math.hypot(dx, dy) < 6) return;
      if (!d.on) { d.on = true; moved.current = true; setDragging(true); }
      const clampTo = (value, min, max) => Math.min(Math.max(value, Math.min(min, 0)), Math.max(max, 0));
      offsets = { ...offsets, [id]: [Math.round(ox + clampTo(dx, d.minX, d.maxX)), Math.round(oy + clampTo(dy, d.minY, d.maxY))] };
      emit();
    };
    const end = (e) => {
      if (e.pointerId !== d.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (d.on) { setDragging(false); persist(); }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  return {
    ref,
    dragging,
    style: { translate: `${offset[0]}px ${offset[1]}px` },
    props: {
      onPointerDown,
      onDragStart: (event) => event.preventDefault(),
      onContextMenu: (event) => event.preventDefault(),
      // The click that ends a drag must not follow the sticker's link.
      onClickCapture: (event) => {
        if (!moved.current) return;
        moved.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
