let ctx: AudioContext | undefined,
  last = 0,
  next = 0,
  n = 0;
export function enable() {
  ctx ??= new AudioContext();
  void ctx.resume();
}
export function beep(freq: number, vol: number, length = 0.09, music = false) {
  if (!ctx || !vol || (!music && ctx.currentTime - last < 0.052)) return;
  const a = ctx.currentTime;
  if (!music) last = a;
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = music ? "triangle" : "square";
  o.frequency.value = freq;
  if (!music) o.frequency.exponentialRampToValueAtTime(freq * 0.42, a + length);
  g.gain.value = vol * 0.00085;
  g.gain.exponentialRampToValueAtTime(0.00001, a + length);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(a + length);
}
export function music(vol: number, peace: boolean) {
  if (!ctx || ctx.currentTime < next) return;
  next = ctx.currentTime + (peace ? 0.43 : 0.26);
  const seq = peace
    ? [0, 4, 7, 12, 11, 7, 4, 2, 5, 9, 12, 16, 14, 9, 7, 2]
    : [0, 7, 3, 7, 0, 8, 7, 3, -2, 5, 2, 5, -2, 7, 5, 2];
  beep(
    (peace ? 330 : 220) * 2 ** (seq[n++ % 16] / 12),
    vol,
    peace ? 0.72 : 0.22,
    true,
  );
}
