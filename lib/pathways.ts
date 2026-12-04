import { getCollection, type Entry } from "@/lib/content";

// Pathways (specializations members can follow) and the officers who lead
// them. Field names match .pages.yml; values come from hand-editable YAML, so
// everything is checked rather than trusted.

export interface Link {
  label: string;
  url: string;
}

export interface Officer {
  slug: string;
  name: string;
  role?: string;
  pronouns?: string;
  photo?: string;
  email?: string;
  links: Link[];
  /** Markdown bio. */
  bio: string;
}

export interface Pathway {
  slug: string;
  title: string;
  /** One-line tagline shown under the title. */
  tagline?: string;
  coverImage?: string;
  tools: string[];
  resources: Link[];
  officers: Officer[];
  /** Markdown intro. */
  intro: string;
}

/** Published pathways in display order: `order` ascending, then title. */
export async function getPathways(): Promise<Pathway[]> {
  const [entries, officerEntries] = await Promise.all([
    getCollection("pathways"),
    getCollection("officers"),
  ]);

  // Reference fields store the officer file's repo path; accept a bare slug
  // too in case an entry is written by hand.
  const officers = new Map<string, Officer>();
  for (const entry of officerEntries) {
    const officer = toOfficer(entry);
    officers.set(entry.path, officer);
    officers.set(entry.slug, officer);
  }

  return entries
    .map((entry) => ({ entry, order: toNumber(entry.data.order) }))
    .sort(
      (a, b) =>
        (a.order ?? Infinity) - (b.order ?? Infinity) ||
        a.entry.title.localeCompare(b.entry.title),
    )
    .map(({ entry }) => ({
      slug: entry.slug,
      title: entry.title,
      tagline: entry.description,
      coverImage: entry.coverImage,
      tools: toStrings(entry.data.tools),
      resources: toLinks(entry.data.resources),
      officers: toStrings(entry.data.officers)
        .map((ref) => officers.get(ref))
        .filter((o): o is Officer => o !== undefined),
      intro: entry.body,
    }));
}

function toOfficer(entry: Entry): Officer {
  const { data } = entry;
  return {
    slug: entry.slug,
    name: entry.title,
    role: toString(data.role),
    pronouns: toString(data.pronouns),
    photo: entry.coverImage,
    email: toString(data.email),
    links: toLinks(data.links),
    bio: entry.body,
  };
}

function toString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function toNumber(value: unknown): number | undefined {
  const n = typeof value === "string" ? Number(value) : value;
  return typeof n === "number" && Number.isFinite(n) ? n : undefined;
}

function toStrings(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [value];
  return list.map(toString).filter((s): s is string => s !== undefined);
}

function toLinks(value: unknown): Link[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const label = toString(item?.label);
    const url = toString(item?.url);
    return url ? [{ label: label ?? url, url }] : [];
  });
}
