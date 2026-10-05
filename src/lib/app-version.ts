import rawSnapshot from "@/generated/releases.json";
import { orderedSnapshot } from "@/domain/app-release";

export const appRelease = orderedSnapshot(rawSnapshot);
export const appVersionLabel = appRelease.version ? `Jatahin ${appRelease.version}` : "Jatahin · Versi pengembangan";
