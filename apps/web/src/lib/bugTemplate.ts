/**
 * Form fields carried by a bookmarkable bug template: the canonical parameter
 * names shared by `createBugAction` (which builds the bookmark), the
 * `/bugs/new/template` page, and the new-bug form prefill. Secret or
 * one-shot form fields (tokens, submit markers) are deliberately absent.
 */
export const TEMPLATE_FIELDS = [
  'productId',
  'componentId',
  'versionId',
  'summary',
  'description',
  'alias',
  'keywords',
  'format',
  'stepsToReproduce',
  'actualResults',
  'expectedResults',
  'additionalInformation',
  'hardware',
  'os',
] as const;
