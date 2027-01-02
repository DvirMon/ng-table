/** A heading's distance from the viewport top, or `null` while it is not in the DOM. */
export interface HeadingPosition {
  readonly anchor: string;
  readonly top: number | null;
}
