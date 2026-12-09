export type CoverMotif =
  | "tide"
  | "constellation"
  | "moth"
  | "rings"
  | "lattice"
  | "bloom"
  | "sun"
  | "keyhole"
  | "feather"
  | "spiral";

export interface CoverDesign {
  /** Cloth colour of the board. */
  background: string;
  /** Title and ornament colour. */
  ink: string;
  /** Secondary motif colour. */
  accent: string;
  motif: CoverMotif;
  /** Manual title line breaks so the cover is typeset deliberately. */
  titleLines: string[];
}
