/** Country/regional dialing codes — E.164 style with leading "+". India first; rest A–Z by label. */
export type PhoneDialOption = { dial: string; label: string };

export const PHONE_DIAL_OPTIONS: readonly PhoneDialOption[] = [
  { dial: "+91", label: "+91 · India" },
  { dial: "+93", label: "+93 · Afghanistan" },
  { dial: "+355", label: "+355 · Albania" },
  { dial: "+61", label: "+61 · Australia" },
  { dial: "+880", label: "+880 · Bangladesh" },
  { dial: "+32", label: "+32 · Belgium" },
  { dial: "+975", label: "+975 · Bhutan" },
  { dial: "+55", label: "+55 · Brazil" },
  { dial: "+1", label: "+1 · Canada / USA" },
  { dial: "+86", label: "+86 · China" },
  { dial: "+33", label: "+33 · France" },
  { dial: "+49", label: "+49 · Germany" },
  { dial: "+62", label: "+62 · Indonesia" },
  { dial: "+39", label: "+39 · Italy" },
  { dial: "+81", label: "+81 · Japan" },
  { dial: "+965", label: "+965 · Kuwait" },
  { dial: "+60", label: "+60 · Malaysia" },
  { dial: "+977", label: "+977 · Nepal" },
  { dial: "+31", label: "+31 · Netherlands" },
  { dial: "+968", label: "+968 · Oman" },
  { dial: "+92", label: "+92 · Pakistan" },
  { dial: "+63", label: "+63 · Philippines" },
  { dial: "+974", label: "+974 · Qatar" },
  { dial: "+7", label: "+7 · Russia / Kazakhstan" },
  { dial: "+966", label: "+966 · Saudi Arabia" },
  { dial: "+65", label: "+65 · Singapore" },
  { dial: "+27", label: "+27 · South Africa" },
  { dial: "+82", label: "+82 · South Korea" },
  { dial: "+34", label: "+34 · Spain" },
  { dial: "+94", label: "+94 · Sri Lanka" },
  { dial: "+41", label: "+41 · Switzerland" },
  { dial: "+66", label: "+66 · Thailand" },
  { dial: "+90", label: "+90 · Turkey" },
  { dial: "+971", label: "+971 · United Arab Emirates" },
  { dial: "+44", label: "+44 · United Kingdom" },
  { dial: "+84", label: "+84 · Vietnam" },
];

/** Longest prefixes first — avoids +1 vs +12 confusion when parsing pasted full numbers */
export function dialsSortedLongestFirst(): readonly string[] {
  return [...new Set(PHONE_DIAL_OPTIONS.map((o) => o.dial))].sort(
    (a, b) => b.length - a.length
  );
}

export function normalizeDialCode(raw: string): string {
  const t = raw.trim().replace(/\s+/g, "");
  if (!t) return "+91";
  if (t.startsWith("+")) return t;
  return `+${t.replace(/^\+/, "")}`;
}
