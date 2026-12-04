import Image from "next/image";
import VectorC from "@/public/Vector_C.svg";
import VectorCDark from "@/public/Vector_C_dark.svg";
import VectorD from "@/public/Vector_D.svg";
import VectorDDark from "@/public/Vector_D_dark.svg";
import VectorG from "@/public/Vector_G.svg";
import VectorGDark from "@/public/Vector_G_dark.svg";
import VectorV from "@/public/Vector_V.svg";
import VectorVDark from "@/public/Vector_V_dark.svg";
import { cn } from "@/lib/utils";

// Each letter is a colored circle with a white letter. The dark-mode versions
// keep the white letters and swap the circles to the dark palette (V #bb86fc,
// G #743df5, D #03dac6, C #cf6679), which are also the section accents. Both
// are rendered and CSS shows one, so it follows the OS setting and the theme
// toggle without JS.
const letters = [
  { src: VectorV, dark: VectorVDark, alt: "V" },
  { src: VectorG, dark: VectorGDark, alt: "G" },
  { src: VectorD, dark: VectorDDark, alt: "D" },
  { src: VectorC, dark: VectorCDark, alt: "C" },
];

const sizes = {
  hero: {
    gap: "gap-1 sm:gap-2 lg:gap-3 xl:gap-4",
    letter: "h-[65px] w-[65px] sm:h-[125px] sm:w-[150px] md:h-[150px]",
  },
  nav: {
    gap: "gap-1 sm:gap-2",
    letter:
      "h-[30px] w-[30px] sm:h-[40px] sm:w-[40px] md:h-[50px] md:w-[50px] lg:h-[60px] lg:w-[60px]",
  },
};

export function VGDCBanner({ size = "hero" }: { size?: keyof typeof sizes }) {
  const { gap, letter } = sizes[size];
  return (
    <div className={`inline-flex flex-row items-center justify-center ${gap}`}>
      {letters.map(({ src, dark, alt }) => (
        <span key={alt} className="contents">
          <Image
            src={src}
            alt={alt}
            className={cn(letter, "dark:hidden")}
            priority
          />
          <Image
            src={dark}
            alt={alt}
            className={cn(letter, "hidden dark:block")}
            priority
          />
        </span>
      ))}
    </div>
  );
}
