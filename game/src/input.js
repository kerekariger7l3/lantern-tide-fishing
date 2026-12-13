// Keyboard + mouse state. `pressed` holds one-frame key taps the world eats.
export const input = {
  keys: new Set(),
  pressed: new Set(),
  mouse: { x: 640, y: 240, down: false, clicked: false, released: false },
};

export function attachInput(canvas) {
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
    }
    if (!e.repeat) input.pressed.add(k);
    input.keys.add(k);
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.key.toLowerCase());
  });
  const toLocal = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
    input.mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
  };
  canvas.addEventListener('mousemove', toLocal);
  canvas.addEventListener('mousedown', (e) => {
    toLocal(e);
    input.mouse.down = true;
    input.mouse.clicked = true;
  });
  window.addEventListener('mouseup', () => {
    if (input.mouse.down) input.mouse.released = true;
    input.mouse.down = false;
  });
}

export function holdingAction() {
  return input.keys.has(' ') || input.mouse.down;
}

export function tappedAction() {
  return input.pressed.has(' ') || input.mouse.clicked;
}

export function endFrame() {
  input.pressed.clear();
  input.mouse.clicked = false;
  input.mouse.released = false;
}
