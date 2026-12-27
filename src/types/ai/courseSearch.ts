import type { AIReference } from "./agent";

export type CourseSearchRole = "student" | "teacher";

export interface CourseSearchProfile {
  status: "ready" | "empty" | "unavailable";
  completed_lessons?: number;
  correct_checks_count?: number;
  incorrect_checks_count?: number;
  concepts: {
    node_id: number;
    title: string;
    learner_count?: number;
    incorrect_checks?: number;
    total_checks?: number;
  }[];
}

export interface CourseSearchProfileResponse {
  profile: CourseSearchProfile;
  index_failures: { content_id: number; title: string }[];
  index_failure_count: number;
}

export interface CourseSearchHit {
  rank: number;
  chunk_id: number;
  reference: Omit<AIReference, "relevance_score">;
  trace: {
    vector_rank: number | null;
    keyword_rank: number | null;
    base_rank: number | null;
    via_graph: boolean;
    profile_boost: boolean;
    parent_context: boolean;
    concept: string | null;
  };
}

export interface CourseSearchResult {
  results: CourseSearchHit[];
  trace: {
    elapsed_ms: number;
    candidate_count: number;
    graph_status: "disabled" | "no_seeds" | "completed" | "unavailable";
    edges: { from: string; to: string; type: string }[];
    prerequisites: string[];
    personalization: "off" | "applied" | "no_match" | "unavailable";
  };
}
