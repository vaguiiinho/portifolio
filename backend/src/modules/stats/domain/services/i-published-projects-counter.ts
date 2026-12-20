/**
 * Port used to derive the number of published cases from the source of
 * truth (the projects catalogue) instead of a manually maintained counter.
 */
export interface IPublishedProjectsCounter {
  count(): Promise<number>;
}
