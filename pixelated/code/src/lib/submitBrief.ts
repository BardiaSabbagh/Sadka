/**
 * BACK-END SEAM
 * The form calls this one function and knows nothing else about delivery.
 * In the demo it sends nothing. To make it real:
 *   1. add a route handler at src/app/api/brief/route.ts (validate again on the server),
 *   2. replace the body below with a fetch() to it and throw on a non-OK response,
 *   3. change `successBody` in src/content/brief.ts.
 */
export type Brief = {
  name: string;
  contact: string;
  services: string[];
  timing: string;
  message: string;
};

export async function submitBrief(brief: Brief): Promise<void> {
  void brief;
}
