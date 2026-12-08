/**
 * Shows "Demo:" controls that stand in for people who can't use ScootOver yet,
 * such as candidates. On by default so the hosted team prototype can run the whole
 * hiring flow; set NEXT_PUBLIC_SHOW_DEMO_CONTROLS=false to hide them.
 */
export const SHOW_DEMO_CONTROLS = process.env.NEXT_PUBLIC_SHOW_DEMO_CONTROLS !== "false";
