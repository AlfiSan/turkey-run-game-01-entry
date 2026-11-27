// Turkey Run — keyboard and mouse input, one job: turn presses and clicks
// into a small, honest state object the game loop reads every frame.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered: cleared by the game each frame
  let pointerX = 0;
  let pointerY = 0;
  let pointerDown = false;
  let pointerClicked = false;

  function keyName(e) {
    if (e.code === 'Space') return 'Space';
    if (e.code === 'ArrowUp') return 'Up';
    if (e.code === 'ArrowDown') return 'Down';
    if (e.code === 'ArrowLeft') return 'Left';
    if (e.code === 'ArrowRight') return 'Right';
    if (e.code === 'Enter') return 'Enter';
    if (e.code === 'KeyR') return 'KeyR';
    if (e.code === 'KeyM') return 'KeyM';
    if (e.code === 'KeyW') return 'Up';
    if (e.code === 'KeyS') return 'Down';
    if (e.code === 'KeyA') return 'Left';
    if (e.code === 'KeyD') return 'Right';
    return e.code;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if (['Space', 'Up', 'Down', 'Left', 'Right'].includes(k)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  window.addEventListener('blur', () => keys.clear());

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = canvasPos(e);
    pointerX = p.x;
    pointerY = p.y;
    pointerDown = true;
    pointerClicked = true;
  });
  window.addEventListener('pointerup', () => {
    pointerDown = false;
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = canvasPos(e);
    pointerX = p.x;
    pointerY = p.y;
  });

  return {
    held(name) {
      return keys.has(name);
    },
    // True only on the frame the key went down.
    wasPressed(name) {
      return pressed.has(name);
    },
    // True only on the frame the pointer went down.
    wasClicked() {
      return pointerClicked;
    },
    pointer() {
      return { x: pointerX, y: pointerY, down: pointerDown };
    },
    endFrame() {
      pressed.clear();
      pointerClicked = false;
    },
  };
}
