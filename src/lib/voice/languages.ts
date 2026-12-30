/** What visitors can choose to speak. Add a language here and in the guide and `gemini.ts`. */
export const voiceLanguages = [
  { value: "en", label: "English" },
  { value: "ta", label: "தமிழ் / Tanglish" },
] as const;

export type VoiceLanguage = (typeof voiceLanguages)[number]["value"];

export const readLanguage = (value: unknown): VoiceLanguage => voiceLanguages.find((language) => language.value === value)?.value ?? "en";
