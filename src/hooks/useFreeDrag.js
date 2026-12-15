import { useRef, useState } from "react";
import { deviceNow } from "./useDevice.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Only the macOS desktop drags things around; iPhone and iPad home screens stay in their grid.
export const canDragOnDesk = () => deviceNow() === "desktop" && window.matchMedia("(pointer: fine)").matches;

// Free dragging for anything on the desktop (icons, widgets, notes, windows).
// Positions are [x, y] fractions of the desk, so the layout survives resizes.
// Elements can go anywhere as long as they stay fully on the desk.
export function useFreeDrag({ id, position, deskRef, onMove, onEnd, onLift, handle }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const latest = useRef({});
  latest.current = { onMove, onEnd };
  const [dragging, setDragging] = useState(false);

  // The pointer is followed on the window, not captured on press: capturing would send the
  // click to this element instead of a link or button inside it (the profile widget's
  // actions), and window listeners still catch a quick flick that leaves the element.
  const onPointerDown = (event) => {
    if (event.button !== 0 || !canDragOnDesk()) return;
    if (event.target.closest("[data-no-drag]")) return;
    if (handle && !event.target.closest(handle)) return;
    const desk = deskRef.current.getBoundingClientRect();
    const box = ref.current.getBoundingClientRect();
    const d = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      start: position,
      maxX: Math.max(0, 1 - box.width / desk.width),
      maxY: Math.max(0, 1 - box.height / desk.height),
      width: desk.width,
      height: desk.height,
      moved: false,
    };
    const move = (e) => {
      if (e.pointerId !== d.pointerId) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) > 4) {
        d.moved = true;
        setDragging(true);
      }
      if (d.moved) latest.current.onMove(id, [clamp(d.start[0] + dx / d.width, 0, d.maxX), clamp(d.start[1] + dy / d.height, 0, d.maxY)]);
    };
    const finish = (e) => {
      if (e.pointerId !== d.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      drag.current = null;
      if (!d.moved) return;
      dragged.current = true;
      setDragging(false);
      latest.current.onEnd?.(id, { x: e.clientX, y: e.clientY });
    };
    drag.current = d;
    dragged.current = false;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    onLift?.(id);
  };

  // Call from onClick: true when the click is the tail end of a drag and should be ignored.
  const wasDragged = () => {
    const value = dragged.current;
    dragged.current = false;
    return value;
  };

  return {
    ref,
    dragging,
    wasDragged,
    dragProps: { onPointerDown },
  };
}
