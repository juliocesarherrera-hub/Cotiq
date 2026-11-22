import assert from 'node:assert/strict';

const luminance = hex => {
  const channels = hex.match(/../g).map(x => parseInt(x, 16) / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
};
for (const [foreground, background, minimum] of [
  ['FFFFFF', '087348', 4.5], ['52665E', 'F3F6F4', 4.5], ['173D32', 'FFFFFF', 4.5],
  ['75867C', 'FFFFFF', 3], ['75867C', 'F3F6F4', 3], ['68420B', 'FFF2D6', 4.5], ['932B2B', 'FFEDED', 4.5],
  ['405349', 'EDF6F0', 4.5], ['175638', 'EDF6F0', 4.5], ['708879', 'FFFFFF', 3],
  ['E8F2EB', '173C2B', 4.5], ['1B2B22', 'E2EAE4', 4.5],
  ['193D2C', 'E5EEE8', 4.5], ['52665E', 'E5EEE8', 4.5], ['708879', 'F3F6F4', 3],
  ['193D2C', 'FFFFFF', 4.5], ['52665E', 'FFFFFF', 4.5],
  ['20352A', 'FFFFFF', 4.5], ['20352A', 'F3F6F4', 4.5], ['173C2B', 'FFFFFF', 4.5],
  ['D6E8DD', '173C2B', 4.5], ['FFFFFF', '2D5540', 4.5],
  ['173C2B', 'F8FBF9', 4.5], ['708879', 'F8FBF9', 3],
  ['20352A', 'F2F5F1', 4.5], ['52665E', 'F2F5F1', 4.5], ['708879', 'F2F5F1', 3],
  ['173C2B', 'E0EADF', 4.5], ['52665E', 'E0EADF', 4.5], ['708879', 'E0EADF', 3],
  ['526C58', 'FFFFFF', 4.5], ['0B5E37', 'E8F1E4', 4.5], ['E2EEE5', '2B503B', 4.5]
]) {
  const a = luminance(foreground), b = luminance(background);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  assert.ok(ratio >= minimum, `${foreground}/${background}: ${ratio}`);
  console.log(`${foreground}/${background}: ${ratio.toFixed(2)} PASS (>=${minimum})`);
}
