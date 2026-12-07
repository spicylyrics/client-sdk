
/** Where to show the verification box when it needs a click. Read every time, so a React ref works. */
export type ContainerTarget =
  | Element
  | { current: Element | null }
  | (() => Element | null | undefined)
  | string
  | null

export interface ClientOptions {
  /** The app's publishable key, sl_pk_... */
  key: string
  /** Where to show the verification box if it needs a click. Without one it sits in the bottom right corner. */
  challengeContainer?: ContainerTarget
  theme?: "dark" | "light" | "auto"
  /** Called with true when the verification box needs a click, false once it doesn't. */
  onChallenge?: (visible: boolean) => void
  /** Per call, in ms. Default 60 s, since a verification can wait for a click. */
  timeoutMs?: number
}

interface TranslationFlags {
  /** Present and true when this element, or something inside it, carries a transliteration. */
  HasTransliterations?: true
  /** Present and true when this element, or something inside it, carries a translation. */
  HasTranslations?: true
}

export interface Syllable {
  /** Without trailing whitespace. */
  Text: string
  /** Seconds from the start of the track. */
  StartTime?: number
  EndTime?: number
  /** True when the next syllable continues the same word. */
  IsPartOfWord?: boolean
  TransliteratedText?: string
  /** IsPartOfWord for the romanisation, which can split words where the text does not. */
  TransliteratedIsPartOfWord?: boolean
}

export interface VocalGroup extends TranslationFlags {
  Syllables: Syllable[]
  StartTime?: number
  EndTime?: number
  TransliteratedText?: string
  TranslatedText?: string
}

export interface SyllableLine extends TranslationFlags {
  Type: "Vocal"
  /** A secondary singer: render on the opposite side. */
  OppositeAligned?: boolean
  Lead: VocalGroup
  /** Background vocals sung over this line. */
  Background?: VocalGroup[]
}

export interface LineLine extends TranslationFlags {
  Type: "Vocal"
  OppositeAligned?: boolean
  /** The full line; background vocals, if any, are appended in parentheses. */
  Text: string
  StartTime?: number
  EndTime?: number
  TransliteratedText?: string
  TranslatedText?: string
}

export interface StaticLine extends TranslationFlags {
  Text: string
  TransliteratedText?: string
  TranslatedText?: string
}

export interface Contributor {
  id: string
  /** Display name where one is set, otherwise the username. */
  username: string
  /** The public profile page; the link a credit line should point at. */
  url: string
  avatar?: string
  hasProfileBanner?: boolean
}

export interface TrackIds {
  spotify: string
  isrc?: string
  apple_music?: string
  tidal?: string
  youtube?: string
}

/** Which catalogue answered: spicy_lyrics is a community sync. */
export type Source = "spicy_lyrics" | "apple_music" | "unknown"

interface LyricsCommon extends TranslationFlags {
  /** The Spotify track id this sync belongs to, whichever id you asked with. */
  id: string
  ids: TrackIds
  source: Source
  SongWriters?: string[]
  /** Only for community syncs (source spicy_lyrics): credit the uploader, and the maker when given. */
  UploadAttribution?: { Uploader: Contributor; Maker?: Contributor }
}

export interface SyllableLyrics extends LyricsCommon {
  Type: "Syllable"
  StartTime?: number
  EndTime?: number
  Content: SyllableLine[]
}

export interface LineLyrics extends LyricsCommon {
  Type: "Line"
  StartTime?: number
  EndTime?: number
  Content: LineLine[]
}

export interface StaticLyrics extends LyricsCommon {
  Type: "Static"
  Lines: StaticLine[]
}

export type Lyrics = SyllableLyrics | LineLyrics | StaticLyrics

/** Send q, or title (with artist and album if you have them); never both. */
export interface SearchQuery {
  q?: string
  title?: string
  artist?: string
  album?: string
  /** The track's length in seconds: tells versions of a song apart. */
  duration?: number
  /** 1 to 20, default 10. */
  limit?: number
}

export type MatchTier =
  | "exact"
  | "likely"
  | "version"
  | "other_artist"
  | "related"

export interface TrackVariant {
  id: string
  album: string | null
  /** Seconds. */
  duration: number
}

export interface TrackResult {
  /** The Spotify track id. Pass it to getLyrics. */
  id: string
  ids: TrackIds
  title: string
  artists: string[]
  album: string | null
  /** Seconds. */
  duration: number
  explicit: boolean
  artwork: string | null
  tier: MatchTier
  variants: TrackVariant[]
}

export interface SearchResults {
  /** Best match first. */
  results: TrackResult[]
}

export type ErrorCode =
  | "invalid_argument"
  | "not_browser"
  | "destroyed"
  | "frame_blocked"
  | "timeout"
  | "network_error"
  | "invalid_response"
  | "sdk_outdated"
  | "challenge_failed"
  | "challenge_unavailable"
  | "verification_failed"
  | "check_unavailable"
  | "key_refused"
  | "not_approved"
  | "wrong_app_type"
  | "origin_not_allowed"
  | "endpoint_disabled"
  | "missing_scope"
  | "rate_limited"
  | "verification_unavailable"
  | "invalid_track_id"
  | "invalid_request"
  | "track_not_found"
  | "lyrics_not_found"
  | "server_busy"
  | "upstream_unavailable"
  | "upstream_rate_limited"
  | "upstream_error"
  | "internal_error"

export interface SpicyLyricsError extends Error {
  name: "SpicyLyricsError"
  code: ErrorCode
  /** The HTTP status behind it, or 0 when the error came from the SDK or the frame. */
  status: number
  /** Whether the same call may work if you try again later. */
  retryable: boolean
}

export interface Client {
  /** Lyrics for a Spotify track id, an ISRC or an Apple Music id: /v1/lyrics/{id}'s Body. */
  getLyrics(id: string): Promise<Lyrics>
  /** Track search, by free text or by fields: /v1/tracks/search's Body. */
  search(query: string | SearchQuery): Promise<SearchResults>
  /** Show the verification box over another element (or none) from now on. */
  setChallengeContainer(target: ContainerTarget): void
  /** Removes the frame and rejects every waiting call. */
  destroy(): void
}

export function createClient(options: ClientOptions): Client
export function isSpicyLyricsError(error: unknown): error is SpicyLyricsError
