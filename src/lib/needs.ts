/** What helps someone, in their words rather than a diagnosis. `tools` are shown on the Tools page. */
export const needs = [
  { id: "screen-reader", label: "I use, or want to learn, a screen reader" },
  { id: "bigger", label: "Bigger text or a magnifier" },
  { id: "contrast", label: "Strong contrast or dark colours" },
  { id: "captions", label: "Captions or written text instead of sound" },
  { id: "no-mouse", label: "Using a keyboard or switch, without a mouse" },
  { id: "voice", label: "Speaking instead of typing" },
  { id: "time", label: "More time, or fewer things at once" },
  { id: "step-free", label: "Step-free places, lifts or ramps" },
  { id: "none", label: "Nothing in particular" },
] as const;

export const needLabel = (id: string) => needs.find((n) => n.id === id)?.label ?? id;

export type Tool = { name: string; on: string; what: string; for: string[]; url: string; by: string };

/** Free tools only. Every link goes to the maker's own help page. */
export const tools: Tool[] = [
  { name: "TalkBack", on: "Android phone", what: "Reads the screen aloud and lets you use the phone by swiping. It is already on most Android phones.", for: ["screen-reader"], by: "Google", url: "https://support.google.com/accessibility/android/answer/6283677?hl=en-GB" },
  { name: "NVDA", on: "Windows computer", what: "A free screen reader. Many offices use Windows, so it is worth learning for work.", for: ["screen-reader"], by: "NV Access", url: "https://www.nvaccess.org/download/" },
  { name: "VoiceOver", on: "iPhone", what: "Reads the screen aloud. It is already on every iPhone, with a practice area.", for: ["screen-reader"], by: "Apple", url: "https://support.apple.com/guide/iphone/turn-on-and-practice-voiceover-iph3e2e415f/ios" },
  { name: "Google Docs and Sheets with a screen reader", on: "Computer with Chrome", what: "How to set up and move around documents and spreadsheets by ear.", for: ["screen-reader"], by: "Google", url: "https://support.google.com/docs/answer/6282736?hl=en" },
  { name: "Select to Speak", on: "Android phone", what: "Tap any words and hear them. Useful if reading for long is tiring.", for: ["bigger", "time"], by: "Google", url: "https://support.google.com/accessibility/android/answer/7349565?hl=en" },
  { name: "Android display and sound settings", on: "Android phone", what: "An overview of what your phone can already do, such as magnification, text size and colour.", for: ["bigger", "contrast"], by: "Google", url: "https://support.google.com/accessibility/android/answer/6006564?hl=en" },
  { name: "Zoom", on: "iPhone", what: "Makes any part of the screen bigger with a three-finger tap.", for: ["bigger"], by: "Apple", url: "https://support.apple.com/guide/iphone/zoom-in-iph3e2e367e/ios" },
  { name: "Live Transcribe", on: "Android phone", what: "Turns speech around you into text on your phone. Useful in lectures and meetings.", for: ["captions"], by: "Google", url: "https://support.google.com/accessibility/android/answer/9158064?hl=en" },
  { name: "Voice Access", on: "Android phone", what: "Use your phone by speaking: open apps, tap buttons and type.", for: ["voice", "no-mouse"], by: "Google", url: "https://support.google.com/accessibility/android/answer/6151854?hl=en" },
  { name: "Voice typing", on: "Windows computer", what: "Speak and the computer types for you, in any app.", for: ["voice"], by: "Microsoft", url: "https://support.microsoft.com/en-us/accessibility/windows/use-voice-typing-to-talk-instead-of-type-on-your-pc" },
  { name: "Keyboard shortcuts for accessibility", on: "Windows computer", what: "Keys that turn on the magnifier, high contrast, Sticky Keys and more.", for: ["no-mouse", "bigger", "contrast"], by: "Microsoft", url: "https://support.microsoft.com/en-us/accessibility/windows/windows-keyboard-shortcuts-for-accessibility" },
];
