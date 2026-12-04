import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLinkIcon, MailIcon } from "lucide-react";
import { AnimatedContent } from "@/components/animated-content";
import { Markdown } from "@/components/markdown";
import { SubNav } from "@/components/sub-nav";
import {
  getPathways,
  type Link as PathwayLink,
  type Officer,
  type Pathway,
} from "@/lib/pathways";

// Same structure as /games/[year]: every pathway is prerendered, unknown
// slugs 404, and the part that depends on the URL streams in behind Suspense
// with the tab row (nothing selected) as the shell.
export async function generateStaticParams() {
  return (await getPathways()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/pathways/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const pathway = (await getPathways()).find((p) => p.slug === slug);
  return {
    title: pathway ? `${pathway.title} · Pathways` : "Pathways",
    description: pathway?.tagline,
  };
}

export default async function PathwayPage({
  params,
}: PageProps<"/pathways/[slug]">) {
  const pathways = await getPathways();

  return (
    <section className="relative z-10 flex h-full w-full flex-col">
      <Suspense fallback={<PathwayTabs pathways={pathways} />}>
        <PathwayContent params={params} pathways={pathways} />
      </Suspense>
    </section>
  );
}

async function PathwayContent({
  params,
  pathways,
}: {
  params: PageProps<"/pathways/[slug]">["params"];
  pathways: Pathway[];
}) {
  const { slug } = await params;
  const pathway = pathways.find((p) => p.slug === slug);
  if (!pathway) notFound();

  return (
    <>
      <PathwayTabs pathways={pathways} current={slug} />
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-gray-100">
        <AnimatedContent uniqueKey={slug}>
          <PathwayArticle pathway={pathway} />
        </AnimatedContent>
      </div>
    </>
  );
}

function PathwayTabs({
  pathways,
  current,
}: {
  pathways: Pathway[];
  current?: string;
}) {
  return (
    <SubNav
      label="Pathways"
      bar="bg-warning-alternative"
      current={current && `/pathways/${current}`}
      items={pathways.map((p) => ({
        href: `/pathways/${p.slug}`,
        label: p.title,
      }))}
    />
  );
}

function PathwayArticle({ pathway }: { pathway: Pathway }) {
  const { title, tagline, coverImage, intro, tools, resources, officers } =
    pathway;

  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-8 font-outfit md:py-12">
      <header className="text-center">
        <h1 className="text-4xl font-bold text-warning-alternative md:text-5xl lg:text-6xl">
          {title}
        </h1>
        {tagline && (
          <p className="mt-3 text-lg text-muted-foreground md:text-xl">
            {tagline}
          </p>
        )}
      </header>

      {/* Intro, with the cover image beside it on wider screens */}
      <div className="flex flex-col gap-8 md:flex-row md:items-start">
        {coverImage && (
          <div className="relative mx-auto aspect-square w-full max-w-sm shrink-0 md:order-2 md:w-64 lg:w-80">
            <Image
              src={coverImage}
              alt={title}
              fill
              sizes="(min-width: 1024px) 20rem, (min-width: 768px) 16rem, 24rem"
              className="rounded-2xl object-cover"
            />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <Markdown variant="pathways">{intro}</Markdown>
        </div>
      </div>

      {(tools.length > 0 || resources.length > 0) && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-6">
          {tools.length > 0 && (
            <Card title="Tools & skills">
              <ul className="flex flex-wrap gap-2">
                {tools.map((tool) => (
                  <li
                    key={tool}
                    className="rounded-full bg-warning-alternative/10 px-3 py-1 text-warning-alternative"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {resources.length > 0 && (
            <Card title="Get started">
              <ul className="flex flex-col gap-2">
                {resources.map((link) => (
                  <li key={link.url}>
                    <ExternalLink link={link} />
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {officers.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-bold md:text-3xl">
            {officers.length > 1 ? "Pathway leads" : "Pathway lead"}
          </h2>
          <ul className="flex flex-col gap-6">
            {officers.map((officer) => (
              <OfficerCard key={officer.slug} officer={officer} />
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border p-5 shadow-sm">
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function ExternalLink({ link }: { link: PathwayLink }) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 underline decoration-warning-alternative underline-offset-4 transition-colors hover:text-warning-alternative"
    >
      {link.label}
      <ExternalLinkIcon className="size-4 shrink-0" />
    </a>
  );
}

function OfficerCard({ officer }: { officer: Officer }) {
  return (
    <li className="flex flex-col items-center gap-5 rounded-xl border p-5 shadow-sm sm:flex-row sm:items-start sm:p-6">
      <div className="relative size-32 shrink-0 overflow-hidden rounded-full bg-warning-alternative ring-4 ring-warning-alternative/25 sm:size-36">
        {officer.photo ? (
          <Image
            src={officer.photo}
            alt={officer.name}
            fill
            sizes="9rem"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-4xl font-bold text-white">
            {officer.name.charAt(0)}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-center text-center sm:items-start sm:text-left">
        <h3 className="text-2xl font-bold">{officer.name}</h3>
        {(officer.role || officer.pronouns) && (
          <p className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
            {officer.role && (
              <span className="font-semibold text-warning-alternative">
                {officer.role}
              </span>
            )}
            {officer.pronouns && (
              <span className="text-muted-foreground">{officer.pronouns}</span>
            )}
          </p>
        )}
        {officer.bio.trim() && (
          <div className="mt-2 w-full text-left">
            <Markdown variant="bio">{officer.bio}</Markdown>
          </div>
        )}
        {(officer.email || officer.links.length > 0) && (
          <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 sm:justify-start">
            {officer.email && (
              <li>
                <a
                  href={`mailto:${officer.email}`}
                  className="inline-flex items-center gap-1.5 underline decoration-warning-alternative underline-offset-4 transition-colors hover:text-warning-alternative"
                >
                  <MailIcon className="size-4 shrink-0" />
                  {officer.email}
                </a>
              </li>
            )}
            {officer.links.map((link) => (
              <li key={link.url}>
                <ExternalLink link={link} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
