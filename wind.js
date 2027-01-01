// Integrate the gusts so mist and airborne specks travel with the wind
// even at low frame rates. Cloth responds later than the crown of the hair.
export function gust(t) {
  return (
    1 +
    0.42 * Math.cos(0.86 * t) +
    0.24 * Math.cos(1.44 * t) +
    0.16 * Math.sin(2.1 * t)
  );
}
export function drift(t) {
  return (
    29 *
    (t +
      (0.42 / 0.86) * Math.sin(0.86 * t) +
      (0.24 / 1.44) * Math.sin(1.44 * t) -
      (0.16 / 2.1) * Math.cos(2.1 * t))
  );
}
