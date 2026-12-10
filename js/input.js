export function bindControls({ onAction, overlayEl }) {
  document.addEventListener("keydown", (event) => {
    if (event.code !== "Space" && event.key !== "ArrowUp") return;
    if (event.repeat) return;

    event.preventDefault();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onAction();
  });

  const canvas = document.getElementById("game");
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    onAction();
  });

  overlayEl.addEventListener("click", (event) => {
    event.preventDefault();
    overlayEl.querySelector("button")?.blur();
    onAction();
  });
}
