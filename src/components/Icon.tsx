type IconProps = {
  name: string;
  size?: number;
  fill?: boolean;
  /** Grade tweaks stroke weight per the design (e.g. 150 on round buttons). */
  grade?: number;
  className?: string;
};

/** Material Symbols Rounded glyph. Add new names to index.html too. */
export function Icon({ name, size = 28, fill = false, grade = 0, className = "" }: IconProps) {
  return (
    <span
      className={`ms ${className}`}
      aria-hidden="true"
      style={{
        fontSize: size,
        fontVariationSettings: `"FILL" ${fill ? 1 : 0}, "wght" 280, "GRAD" ${grade}, "opsz" ${Math.min(48, Math.max(20, size))}`,
      }}
    >
      {name}
    </span>
  );
}
