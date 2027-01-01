import type Phaser from "phaser";
const CRACK_SOUND_DURATION_SEC = 0.18;
const CRACK_SOUND_HIGHPASS_HZ = 2400;
const CRACK_SOUND_VOLUME = 0.5;
const CRACK_SOUND_DECAY_EXPONENT = 6;
// 記憶が破損したときのSE「ピシッ」。
// TODO: 効果音の素材ができたら差し替える。今はWeb Audioで短いひび割れの音を作って鳴らす。
export function playMemoryCrackSound(scene: Phaser.Scene): void {
  const context = (scene.sound as Phaser.Sound.WebAudioSoundManager).context;
  if (!context) return;
  const lengthSamples = Math.floor(context.sampleRate * CRACK_SOUND_DURATION_SEC);
  const buffer = context.createBuffer(1, lengthSamples, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < lengthSamples; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / lengthSamples, CRACK_SOUND_DECAY_EXPONENT);
  }
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = CRACK_SOUND_HIGHPASS_HZ;
  const gain = context.createGain();
  gain.gain.value = CRACK_SOUND_VOLUME;
  source.buffer = buffer;
  source.connect(filter).connect(gain).connect(context.destination);
  source.start();
}
