import { z } from "zod";

export const releaseTagSchema = z.string().max(64).regex(/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
export const commitSchema = z.string().regex(/^[a-f0-9]{40}$/);
export const releaseEntrySchema = z.strictObject({
  tag: releaseTagSchema,
  title: z.string().min(1).max(160),
  publishedAt: z.iso.datetime().nullable(),
  notes: z.string().max(20_000),
});
export const releaseSnapshotSchema = z.strictObject({
  version: releaseTagSchema.nullable(),
  commit: commitSchema.nullable(),
  releases: z.array(releaseEntrySchema).max(1000),
}).superRefine((snapshot, ctx) => {
  if (snapshot.version === null && snapshot.releases.length > 0)
    ctx.addIssue({ code: "custom", message: "Build pengembangan tidak memiliki rilis." });
  if (snapshot.version !== null && (!snapshot.commit || !snapshot.releases.some((release) => release.tag === snapshot.version)))
    ctx.addIssue({ code: "custom", message: "Versi build harus memiliki commit dan catatan rilis." });
  const tags = snapshot.releases.map((release) => release.tag);
  if (new Set(tags).size !== tags.length)
    ctx.addIssue({ code: "custom", message: "Tag rilis tidak boleh duplikat." });
  if (snapshot.version && tags.some((tag) => compareReleaseTags(tag, snapshot.version!) > 0))
    ctx.addIssue({ code: "custom", message: "Rilis yang lebih baru dari build tidak boleh ditampilkan." });
});

export type ReleaseEntry = z.infer<typeof releaseEntrySchema>;
export type ReleaseSnapshot = z.infer<typeof releaseSnapshotSchema>;

export function compareReleaseTags(left: string, right: string): number {
  const a = releaseTagSchema.parse(left).slice(1).split(".").map(BigInt);
  const b = releaseTagSchema.parse(right).slice(1).split(".").map(BigInt);
  for (let index = 0; index < a.length; index++) {
    if (a[index] !== b[index]) return a[index] > b[index] ? 1 : -1;
  }
  return 0;
}

export function developmentSnapshot(commit: string | null = null): ReleaseSnapshot {
  return releaseSnapshotSchema.parse({ version: null, commit, releases: [] });
}

export function orderedSnapshot(input: unknown): ReleaseSnapshot {
  const snapshot = releaseSnapshotSchema.parse(input);
  return { ...snapshot, releases: [...snapshot.releases].sort((a, b) => compareReleaseTags(b.tag, a.tag)) };
}
