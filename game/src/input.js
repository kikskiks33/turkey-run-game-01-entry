// Keyboard and mouse, kept boring on purpose: space (or up, or a click) jumps,
// down slides, R restarts after the run ends. The game never needs more than that.
export function attachInput(canvas, handlers) {
  const pressed = new Set();
  const queue = [];

  function onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    pressed.add(event.code);
    queue.push(event.code);
    handlers.onKey(event.code);
  }
  function onKeyUp(event) {
    pressed.delete(event.code);
  }
  function onPointer(event) {
    event.preventDefault();
    queue.push('Pointer');
    handlers.onPointer();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  return {
    /** Drain the keys pressed since the last frame, oldest first. */
    drain() {
      return queue.splice(0, queue.length);
    },
    held(code) {
      return pressed.has(code);
    },
  };
}
