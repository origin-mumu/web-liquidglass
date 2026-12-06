/** The few glyphs the demo draws: paths in a 16px box, stroked in the current colour. */

export const GLYPHS = {
  inbox: `<path d="M2.4 9.2h2.7l.8 1.7h4.2l.8-1.7h2.7" /><path d="M3.5 3.1h9l1.1 6.1v3.7H2.4V9.2Z" />`,
  sent: `<path d="M2.6 8 13.4 3.2 11 12.8 7.4 9.6Z" /><path d="M7.4 9.6 13.4 3.2" />`,
  draft: `<path d="m10.4 2.9 2.7 2.7-7.6 7.6-3.4.7.7-3.4Z" />`,
  archive: `<rect x="2.4" y="3.2" width="11.2" height="3.2" rx="1" /><path d="M3.4 6.4v6.4h9.2V6.4M6.4 9h3.2" />`,
  trash: `<path d="M2.9 4.6h10.2M6.3 4.6V3.1h3.4v1.5M4.3 4.6l.6 8.3h6.2l.6-8.3" />`,
  settings: `<circle cx="8" cy="8" r="2.2" /><path d="M8 2.2v1.6M8 12.2v1.6M2.2 8h1.6M12.2 8h1.6M3.9 3.9l1.1 1.1M11 11l1.1 1.1M12.1 3.9 11 5M5 11l-1.1 1.1" />`,
  person: `<circle cx="8" cy="5.6" r="2.5" /><path d="M3.6 13.1a4.7 4.7 0 0 1 8.8 0" />`,
  people: `<circle cx="6.2" cy="5.8" r="2.3" /><path d="M2.3 13a4.2 4.2 0 0 1 7.8 0" /><path d="M10.2 3.9a2.3 2.3 0 0 1 0 4.4M11.4 9.4a4.2 4.2 0 0 1 2.3 3.6" />`,
  star: `<path d="m8 2.6 1.7 3.6 3.9.5-2.9 2.7.7 3.9L8 11.4l-3.4 1.9.7-3.9L2.4 6.7l3.9-.5Z" />`,
  folder: `<path d="M2.4 4.6c0-.6.5-1.1 1.1-1.1h2.3l1.2 1.5h5.5c.6 0 1.1.5 1.1 1.1v5.3c0 .6-.5 1.1-1.1 1.1H3.5c-.6 0-1.1-.5-1.1-1.1Z" />`,
  plus: `<path d="M8 3.2v9.6M3.2 8h9.6" />`,
  back: `<path d="M9.8 3.6 5.4 8l4.4 4.4" />`,
  forward: `<path d="M6.2 3.6 10.6 8l-4.4 4.4" />`,
  sidebar: `<rect x="2.2" y="3.6" width="11.6" height="8.8" rx="2.2" /><path d="M6.3 3.6v8.8" />`,
  grid: `<rect x="2.6" y="2.6" width="4.6" height="4.6" rx="1.2" /><rect x="8.8" y="2.6" width="4.6" height="4.6" rx="1.2" /><rect x="2.6" y="8.8" width="4.6" height="4.6" rx="1.2" /><rect x="8.8" y="8.8" width="4.6" height="4.6" rx="1.2" />`,
  list: `<path d="M5.6 4.4h8M5.6 8h8M5.6 11.6h8" /><circle cx="3" cy="4.4" r="0.9" fill="currentColor" stroke="none" /><circle cx="3" cy="8" r="0.9" fill="currentColor" stroke="none" /><circle cx="3" cy="11.6" r="0.9" fill="currentColor" stroke="none" />`,
} as const;

export type IconName = keyof typeof GLYPHS;
