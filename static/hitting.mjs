const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function judgeSwing(progress, pitchX, pitchY) {
  const timingError = progress - 0.94;
  const timing = timingError < -0.035 ? "EARLY" : timingError > 0.025 ? "LATE" : "GOOD TIMING";
  const distance = Math.hypot(pitchX - 0.5, pitchY - 0.5);

  if (Math.abs(timingError) > 0.18) {
    return { kind: "miss", label: `TOO ${timing}` };
  }

  const direction = clamp(-timingError * 3 + (pitchX - 0.5) * 0.3, -0.65, 0.65);
  const quality = 1 - Math.abs(timingError) / 0.18 * 0.75 - distance * 0.45;
  if (quality < 0.2) return { kind: "miss", label: `${timing} — MISSED IT` };
  if (quality < 0.48) return { kind: "foul", label: `${timing} — FOUL BALL`, direction: direction || 0.3 };

  const trajectory = pitchY > 0.68 ? "GROUND BALL" : pitchY < 0.32 ? "FLY BALL" : "LINE DRIVE";
  if (quality >= 0.88 && trajectory !== "GROUND BALL") {
    return { kind: "homeRun", label: `${timing} — HOME RUN!`, direction, trajectory };
  }
  if (quality < 0.65) return { kind: "out", label: `${timing} — ${trajectory} OUT`, direction, trajectory };
  return { kind: "hit", label: `${timing} — ${trajectory} HIT`, direction, trajectory };
}

export function foulStrikes(strikes) {
  return Math.min(strikes + 1, 2);
}
