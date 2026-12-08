import Image from "next/image";

/** A Figma icon exported as stacked layers: [file number, CSS inset]. */
type Layer = [number, string];

function LayeredIcon({ dir, layers, className }: { dir: string; layers: Layer[]; className: string }) {
  return (
    <span aria-hidden className={`relative block shrink-0 overflow-clip ${className}`}>
      {layers.map(([file, inset], i) => (
        <span key={i} className="absolute" style={{ inset }}>
          <Image src={`/hiring/${dir}/${file}.svg`} alt="" fill />
        </span>
      ))}
    </span>
  );
}

const numbered = (first: number, insets: string[]): Layer[] => insets.map((inset, i) => [first + i, inset]);

const OFFER_LETTER = numbered(0, [
  "0",
  "17.31% 0 0 12.16%",
  "17.31% 30.88% 64.69% 45.46%",
  "17.31% 30.88% 64.69% 57.32%",
  "40.94% 19.6% 37.39% 34.16%",
  "40.94% 19.59% 37.39% 57.32%",
  "27.78% 19.6% 49.42% 34.16%",
  "27.78% 19.59% 49.42% 57.32%",
  "47.91% 52.21% 45.09% 40.6%",
  "47.91% 26.04% 45.09% 66.77%",
  "49.9% 12.56% 19.99% 11.99%",
  "49.9% 12.56% 19.99% 57.32%",
  "55.97% 79.24% 17.33% 0.71%",
  "51.17% 70.62% 17.59% 4.25%",
  "69.72% 76.35% 22.8% 16.16%",
]);

const EMPLOYMENT_CONTRACT = numbered(1, [
  "0 11.37% 33.42% 20.12%",
  "20.73% 29.9% 60.82% 29.88%",
  "12.01% 28.64% 85.85% 30.18%",
  "0 4.06% 82.58% 81.2%",
  "41.81% 21.99% -0.01% 2.47%",
  "75.92% 22.34% 12.85% 61.08%",
  "90.32% 45.18% 9.67% 54.81%",
  "91.94% 46.16% 0 38.43%",
  "92.5% 47.36% 7.5% 52.64%",
  "85.33% 37.87% 4.07% 46.56%",
  "81.05% 29.27% 7.76% 53.69%",
  "38.4% 72.02% 28.03% 0.02%",
  "61.87% 89.8% 33.89% 5.96%",
  "44.81% 9.28% 20.98% 27.34%",
  "38.64% 0.03% 27.18% 73.44%",
  "62.78% 5.86% 32.98% 89.89%",
  "77.59% 59.23% 4.64% 25.98%",
  "77.59% 61.54% 4.65% 25.98%",
  "74.87% 66.93% 9.12% 19.51%",
  "74.87% 69.21% 9.13% 19.51%",
  "85.49% 55.24% 2.07% 33.69%",
  "85.5% 57.53% 2.06% 33.69%",
  "74.19% 75.95% 15.15% 14.23%",
  "74.21% 78.24% 15.14% 14.23%",
]);

const GOOGLE_DOC: Layer[] = [
  [1, "-0.05% 1.22% 0.05% 2.56%"],
  [2, "-0.01% 1.31% 0.01% 50.59%"],
  [3, "-0.01% 1.31% 73.64% 65.38%"],
  [4, "41.18% 23.51% 52.96% 24.68%"],
  [4, "52.89% 23.51% 41.25% 24.68%"],
  [4, "64.61% 23.51% 29.53% 24.68%"],
  [5, "76.34% 38.31% 17.8% 24.68%"],
  [6, "76.35% 38.31% 17.79% 50.59%"],
  [7, "64.64% 23.51% 29.51% 50.59%"],
  [7, "52.9% 23.51% 41.24% 50.59%"],
  [7, "41.19% 23.51% 52.95% 50.59%"],
];

export const OfferLetterIcon = () => <LayeredIcon dir="offer-letter" layers={OFFER_LETTER} className="size-4" />;

export const EmploymentContractIcon = () => (
  <LayeredIcon dir="employment-contract" layers={EMPLOYMENT_CONTRACT} className="size-4" />
);

/** Document icon beside file names (Figma "fi_2991108"). */
export const DocumentIcon = () => <LayeredIcon dir="gdoc" layers={GOOGLE_DOC} className="h-[20.211px] w-4" />;

/** Blue tick (Figma "fi_10629607"). */
export const ChecklistIcon = () => (
  <span aria-hidden className="relative block size-4 shrink-0">
    <Image src="/hiring/check-doc.svg" alt="" width={15} height={15} className="absolute top-[0.5px] left-[0.5px]" />
  </span>
);
