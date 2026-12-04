import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubNav } from "@/components/sub-nav";
import { Markdown } from "@/components/markdown";
import { getGameYears, yearLabel, type GameYear } from "@/lib/games";
import { GamesView } from "../games-view";

// Every year is prerendered; any other year is a 404 (dynamicParams isn't
// available with Cache Components, so unknown years are rejected below).
export async function generateStaticParams() {
  return (await getGameYears()).map(({ year }) => ({ year }));
}

export async function generateMetadata({
  params,
}: PageProps<"/games/[year]">): Promise<Metadata> {
  const { year } = await params;
  return { title: `Games · ${yearLabel(year)}` };
}

// The year comes from the URL, which can't be part of the shell shared by
// every /games/[year] link. So the shell is the year tabs (nothing selected),
// and everything that depends on the year streams in behind Suspense.
export default async function GamesYearPage({
  params,
}: PageProps<"/games/[year]">) {
  const years = await getGameYears();

  return (
    <section className="relative z-10 flex h-full w-full flex-col">
      <Suspense fallback={<YearTabs years={years} />}>
        <YearContent params={params} years={years} />
      </Suspense>
    </section>
  );
}

async function YearContent({
  params,
  years,
}: {
  params: PageProps<"/games/[year]">["params"];
  years: GameYear[];
}) {
  const { year } = await params;
  const current = years.find((y) => y.year === year);
  if (!current) notFound();

  return (
    <>
      <YearTabs years={years} current={year} />
      <div className="min-h-0 flex-1">
        <GamesView
          key={year}
          yearLabel={yearLabel(year)}
          games={current.games.map((game) => ({
            title: game.title,
            slug: game.slug,
            coverImage: game.coverImage,
            jam: game.jam,
            content: <Markdown variant="games">{game.body}</Markdown>,
          }))}
        />
      </div>
    </>
  );
}

function YearTabs({ years, current }: { years: GameYear[]; current?: string }) {
  return (
    <SubNav
      label="Years"
      bar="bg-success-alternative"
      current={current && `/games/${current}`}
      items={years.map(({ year }) => ({
        href: `/games/${year}`,
        label: yearLabel(year),
      }))}
    />
  );
}
