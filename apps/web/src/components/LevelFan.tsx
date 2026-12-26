/** The mark for a level: a five-blade fan with one blade lit for each level. */
export function LevelFan({ level, size, lit = false }: { level: number; size: number; lit?: boolean }) {
  return (
    <svg className={`lvfan${lit ? ' lit' : ''}`} style={{ width: size, height: size }} viewBox="-50 -50 100 100" aria-hidden="true">
      <circle className="rim" r="46" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} className={`b${i}${i < level ? '' : ' off'}`} transform={`rotate(${i * 72})`} d="M-5 -11C-9 -24 -3 -36 12 -40C22 -37 29 -30 31 -24C20 -25 11 -19 7 -9Z" />
      ))}
      <circle r="9" />
    </svg>
  );
}

/** "Level 3" beside a name in the gallery. */
export function LevelTag({ level }: { level: number | null }) {
  return level ? <span className="lvtag"><LevelFan level={level} size={18} />Level {level}</span> : null;
}
