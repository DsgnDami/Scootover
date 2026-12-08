import Image from "next/image";

/**
 * Decorative dot grid behind illustrations (Figma "Dot Grid").
 * Each row is one exported SVG strip; `rows` lists the strip per row, top to bottom.
 */
export function DotGrid({
  rows,
  rowWidth,
  rowHeight,
  className = "",
}: {
  rows: string[];
  rowWidth: number;
  rowHeight: number;
  className?: string;
}) {
  return (
    <div aria-hidden className={`absolute overflow-clip ${className}`}>
      {rows.map((src, i) => (
        <Image
          key={i}
          src={src}
          alt=""
          width={rowWidth}
          height={rowHeight}
          className="absolute left-0 max-w-none"
          style={{ top: i * rowHeight, width: rowWidth, height: rowHeight }}
        />
      ))}
    </div>
  );
}

/** 11 rows of the 100×9 strip, as used by the 93×95 grids. */
export const dotRows = (src: string) => Array.from({ length: 11 }, () => src);
