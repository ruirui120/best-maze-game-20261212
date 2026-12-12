// Short two-voice chimes, synthesized only after a gesture.
const phrases = {
  tick: [554], route: [690, 902], begin: [392, 494, 587, 784],
  gem: [1175, 1568], sigil: [587, 784, 988, 1175], open: [494, 740, 988, 1175, 1480],
  hit: [196, 123, 87], locked: [175, 147], lost: [392, 330, 294, 196],
  jump: [330, 660, 990], aim: [880], clear: [392, 494, 587, 784, 988],
  win: [392, 494, 587, 784, 740, 988, 1175, 1568],
};
let context, output;
export let muted = false;

export function unlockSound() {
  if (!window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    output = context.createGain();
    output.connect(context.destination);
  }
  if (context.state === 'suspended') context.resume();
}

export function toggleSound() {
  muted = !muted;
  if (output) output.gain.value = muted ? 0 : 1;
  chime('tick');
}

export function chime(name) {
  if (!context || muted) return;
  const short = name === 'route' || name === 'tick';
  phrases[name].forEach((note, i) => {
    const t = context.currentTime + i * (short ? 0.035 : 0.093);
    for (const overtone of [1, 2.004]) {
      const wave = context.createOscillator(), env = context.createGain();
      wave.type = name === 'hit' ? 'triangle' : 'sine';
      wave.frequency.value = note * overtone;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime((short ? 0.023 : 0.075) / overtone, t + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, t + (short ? 0.13 : 0.53));
      wave.connect(env).connect(output);
      wave.start(t);
      wave.stop(t + 0.55);
    }
  });
}
