"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDownIcon } from "lucide-react";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { cn } from "@/lib/utils";
import { AnimatedContent } from "@/components/animated-content";
import { DotButton, useDotButton } from "@/components/carousel-dot-button";
import { ScrollRow } from "@/components/scroll-row";
import { SubNav } from "@/components/sub-nav";

export interface Game {
  title: string;
  slug: string;
  coverImage?: string;
  jam: string;
  content: ReactNode;
}

const RESUME_DELAY_MS = 5000;
/** More jams than this in a year and the picker is a dropdown everywhere. */
const INLINE_JAM_LIMIT = 4;

/**
 * One year's games: carousel + description. Stacked on tall screens, side by
 * side on `wide:` ones (see the variant in globals.css). Also draws the
 * header row: years link to other years, and the jam picker chooses which
 * jam's games the carousel holds (it never scrolls between jams).
 */
export function GamesView({
  games,
  yearLabel,
  years,
  currentYear,
}: {
  games: Game[];
  yearLabel: string;
  /** Links for the year row, and the current one's href. */
  years: { href: string; label: string }[];
  currentYear: string;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [autoplay] = useState(() =>
    Autoplay({ delay: 5000, stopOnInteraction: true, stopOnMouseEnter: true }),
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center", containScroll: false },
    [autoplay],
  );
  const { selectedIndex, onDotButtonClick } = useDotButton(emblaApi);

  // Games arrive grouped by jam; the carousel only ever holds one jam's games.
  const jams = useMemo(() => {
    const result: { name: string; games: Game[] }[] = [];
    for (const game of games) {
      const last = result.at(-1);
      if (last?.name === game.jam) last.games.push(game);
      else result.push({ name: game.jam, games: [game] });
    }
    return result;
  }, [games]);
  const [activeJam, setActiveJam] = useState(jams[0]?.name);
  const slides = jams.find((j) => j.name === activeJam)?.games ?? [];

  // Swapping jams replaces the slides: re-measure them and start from the
  // jam's first game with a fresh autoplay timer.
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    emblaApi.scrollTo(0, true);
    emblaApi.plugins().autoplay?.reset();
  }, [emblaApi, activeJam]);

  // Pause autoplay while the visitor is reading the game description, and
  // resume a few seconds after they leave it.
  useEffect(() => {
    const section = contentRef.current;
    if (!emblaApi || !section) return;

    let resumeTimer: ReturnType<typeof setTimeout> | undefined;
    const pause = () => {
      clearTimeout(resumeTimer);
      emblaApi.plugins().autoplay?.stop();
    };
    const resume = () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(
        () => emblaApi.plugins().autoplay?.play(),
        RESUME_DELAY_MS,
      );
    };

    const engage = ["mouseenter", "touchstart", "scroll"] as const;
    const disengage = ["mouseleave", "touchend"] as const;
    engage.forEach((e) => section.addEventListener(e, pause));
    disengage.forEach((e) => section.addEventListener(e, resume));

    return () => {
      clearTimeout(resumeTimer);
      engage.forEach((e) => section.removeEventListener(e, pause));
      disengage.forEach((e) => section.removeEventListener(e, resume));
    };
  }, [emblaApi]);

  const current = slides[selectedIndex] ?? slides[0];

  return (
    <div className="flex h-full w-full flex-col">
      {/* Header row: years on the left, this year's jams on the right
          (wrapping under the years on narrow screens). */}
      <SubNav
        section="/games"
        items={years}
        current={currentYear}
        end={
          <JamPicker
            jams={jams.map((j) => j.name)}
            active={activeJam}
            onSelect={setActiveJam}
          />
        }
      />

      <div className="flex min-h-0 flex-1 flex-col wide:flex-row fold-x:flex-row! fold-y:flex-col!">
        {/* Carousel column: fixed share of the height when stacked, fills the
          remaining width when side by side. With a hinge reported, it fills
          the first screen half and the description (sized to the second
          half) takes the other. */}
        <div className="flex shrink-0 flex-col wide:min-h-0 wide:flex-1 fold-y:min-h-0 fold-y:flex-1">
          <div className="h-[38dvh] wide:h-auto wide:min-h-0 wide:flex-1 fold-y:h-auto fold-y:min-h-0 fold-y:flex-1">
            <div className="h-full w-full overflow-hidden" ref={emblaRef}>
              <div className="flex h-full">
                {slides.map((game) => (
                  <div
                    key={game.slug}
                    className="flex min-w-0 shrink-0 grow-0 basis-full items-center justify-center px-4"
                  >
                    {game.coverImage ? (
                      <div className="relative h-[90%] w-[90%]">
                        <Image
                          src={game.coverImage}
                          alt={game.title}
                          fill
                          sizes="(min-aspect-ratio: 4/5) and (min-width: 40rem) 60vw, 90vw"
                          className="object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex h-[90%] w-[90%] items-center justify-center rounded-lg bg-muted">
                        <p className="font-outfit text-muted-foreground">
                          No image available
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Dots for the selected jam only */}
          <div className="flex flex-wrap items-center justify-center gap-y-2 px-4 py-3">
            {slides.map((game, i) => (
              <DotButton
                key={game.slug}
                selected={game === current}
                onClick={() => onDotButtonClick(i)}
                selectedColor="bg-success-alternative"
              />
            ))}
          </div>
        </div>

        {/* Description: below the carousel when stacked, beside it otherwise */}
        <div
          ref={contentRef}
          className={cn(
            "min-h-0 flex-1 overflow-y-auto p-4",
            // Near-square screens split 50/50 so each panel sits on one half of
            // an unfolded foldable; clearly wider screens give the carousel more.
            "wide:w-1/2 wide:flex-none widescreen:w-[max(20rem,33%)]",
            "fold-x:ml-(--fold-hinge) fold-x:w-(--fold-second)!",
            "fold-y:mt-(--fold-hinge) fold-y:h-(--fold-second) fold-y:w-full! fold-y:flex-none",
          )}
        >
          {current && (
            <AnimatedContent uniqueKey={current.slug}>
              <div className="flex flex-col items-center gap-1 py-4 text-center font-outfit">
                <p className="text-sm font-semibold tracking-wide text-success-alternative uppercase">
                  {current.jam} · {yearLabel}
                </p>
                <h1 className="text-3xl font-bold text-success-alternative">
                  {current.title}
                </h1>
              </div>
              <div className="w-full px-4 font-outfit">{current.content}</div>
            </AnimatedContent>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Picks the jam the carousel shows. A short list of links on wider screens;
 * a dropdown on phones, or everywhere once a year has more than
 * INLINE_JAM_LIMIT jams, so any number of jams fits.
 */
function JamPicker({
  jams,
  active,
  onSelect,
}: {
  jams: string[];
  active?: string;
  onSelect: (jam: string) => void;
}) {
  const inline = jams.length <= INLINE_JAM_LIMIT;

  return (
    <>
      <label
        className={cn(
          "relative flex items-center gap-2 py-2 text-sm sm:text-base",
          inline && "sm:hidden",
        )}
      >
        <span className="text-muted-foreground">Jam</span>
        <select
          value={active}
          onChange={(e) => onSelect(e.target.value)}
          className="max-w-full cursor-pointer appearance-none truncate border-b-2 border-success-alternative bg-transparent py-0.5 pr-6 text-foreground outline-none focus-visible:bg-success-alternative/10"
        >
          {jams.map((jam) => (
            <option key={jam} value={jam}>
              {jam}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-0 size-4 text-muted-foreground" />
      </label>

      {inline && (
        <ScrollRow className="hidden sm:block">
          <ul
            aria-label="Jams"
            className="group/jams flex w-max items-center py-2.5 text-sm sm:text-base"
          >
            {jams.map((jam, i) => {
              const isActive = jam === active;
              return (
                <li key={jam} className="flex items-center">
                  {i > 0 && (
                    <span aria-hidden className="px-2.5 text-muted-foreground">
                      ·
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelect(jam)}
                    aria-pressed={isActive}
                    className={cn(
                      "group relative text-nowrap transition-colors",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {jam}
                    <span
                      className={cn(
                        "absolute -bottom-1 left-0 h-0.5 bg-success-alternative transition-all duration-300 ease-in-out group-hover:w-full",
                        isActive
                          ? "w-full group-has-[button[aria-pressed=false]:hover]/jams:w-0"
                          : "w-0",
                      )}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </ScrollRow>
      )}
    </>
  );
}
