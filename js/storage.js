const BEST_KEY = "flappy:best";

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function loadBest() {
  const value = read(BEST_KEY);
  return typeof value === "number" ? value : 0;
}

export function saveBest(value) {
  write(BEST_KEY, value);
}
