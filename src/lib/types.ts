// Mirrors the JSON the Go API returns (internal/domain).

export type Status = "verified" | "corroborated" | "unverified" | "disputed";
export type Precision = "day" | "month" | "year" | "unknown";

export interface PartialDate {
  date?: string; // YYYY-MM-DD; first day of the period for month or year
  precision: Precision;
}

export interface Source {
  slug: string;
  title: string;
  publisher: string;
  kind: "primary" | "secondary" | "news" | "reference";
  url?: string;
  published_on?: string;
  retrieved_on: string;
}

export interface Citation {
  source: Source;
  stance: "supports" | "contradicts";
  locator?: string;
  resolution?: string;
}

/** An openly licensed image we link to. Always shown with its credit. */
export interface Photo {
  url: string;
  credit: string;
  license: string; // e.g. "cc-by-sa-4.0", "cc0-1.0", "public-domain"
  source_url: string; // the page that shows the licence
}

export interface Person {
  slug: string;
  full_name: string;
  sort_name: string;
  gender?: string;
  birth_date?: PartialDate;
  death_date?: PartialDate;
  photo?: Photo;
}

export interface Party {
  slug: string;
  name: string;
  acronym: string;
}

/** The state, or the country for federal offices. Used to group lists. */
export interface Place {
  slug: string;
  name: string;
  kind: string;
}

export interface Office {
  slug: string;
  name: string;
  /** Empty on offices embedded in terms and profiles; set on the office and election endpoints. */
  place?: Place;
  type: { slug: string; name: string; level: "federal" | "state" | "local"; description?: string };
}

export interface Term {
  slug: string;
  person: Person;
  office: Office;
  party?: Party;
  title: string;
  capacity: "substantive" | "acting";
  start: PartialDate;
  end?: PartialDate; // absent while serving
  how_selected: string;
  how_ended?: string;
  election?: string; // slug of the election that produced this term
  status: Status;
  citations?: Citation[];
  /** Only on a holder lookup: the acting holder serving alongside this substantive one. */
  acting?: Term;
}

export interface Candidacy {
  slug: string;
  person: Person;
  party?: Party;
  running_mate?: Person;
  ballot_status: string;
  votes?: number;
  outcome: "pending" | "won" | "lost" | "won_overturned" | "won_by_court" | "unknown";
  status: Status;
  citations?: Citation[];
}

export interface CourtRuling {
  slug: string;
  court: string;
  decided_on: string;
  summary: string;
  status: Status;
  citations?: Citation[];
}

export interface Election {
  slug: string;
  office: Office;
  held_on: string;
  cycle: number;
  kind: string;
  election_status: "scheduled" | "held" | "postponed" | "annulled" | "nullified_by_court";
  registered?: number;
  accredited?: number;
  valid_votes?: number;
  rejected_votes?: number;
  status: Status;
  candidacies?: Candidacy[];
  rulings?: CourtRuling[];
  citations?: Citation[];
}

export interface PersonCandidacy {
  slug: string;
  election: string;
  office: Office;
  cycle: number;
  held_on: string;
  party?: Party;
  votes?: number;
  outcome: Candidacy["outcome"];
  status: Status;
  citations?: Citation[];
}

export interface Profile {
  person: Person;
  terms: Term[];
  candidacies: PersonCandidacy[];
}

export interface SearchResults {
  query: string;
  people: { slug: string; full_name: string; matched_name?: string }[];
  offices: { slug: string; name: string; level: "federal" | "state" | "local" }[];
  elections: { slug: string; office_name: string; cycle: number; held_on: string; election_status: Election["election_status"] }[];
}

export interface ApiEnvelope<T> {
  status: "success" | "error";
  data?: T;
  error?: { code: string; message: string };
}

/** What still needs checking: counts by label, and the records a reader could help with. */
export interface ReviewCount {
  kind: "term" | "election" | "candidacy" | "court_ruling";
  verified: number;
  corroborated: number;
  unverified: number;
  disputed: number;
}

export interface ReviewItem {
  kind: "term" | "election" | "court_ruling";
  slug: string;
  title: string;
  subtitle: string;
  status: "unverified" | "disputed";
  /** Different non-reference publishers behind it. */
  sources: number;
  target: { kind: "person" | "election"; slug: string };
}

export interface Review {
  counts: ReviewCount[];
  items: ReviewItem[];
  limit: number;
}
