/**
 * aiService.ts
 * Frontend client for all AI features (Phase 1 & 2).
 * Calls Go lms-service endpoints which proxy to ai-service internally.
 */
import { lmsApiClient } from "../lms/lmsApiClient";
import { getAccessToken } from "../auth/authToken";

// ─── Phase 1: Diagnosis ───────────────────────────────────────────────────────

export interface DeepLink {
  content_id?: number;
  source_type: "document" | "video";
  page_number?: number;
  start_time_sec?: number;
  end_time_sec?: number;
  url_fragment?: string;
  file_url?: string;
  title?: string;
  content_type?: string;
  snippet?: string;
}

export interface DiagnosisResult {
  explanation: string;
  gap_type: "misconception" | "missing_prerequisite" | "careless_error" | "unknown";
  knowledge_gap: string;
  study_suggestion: string;
  confidence: number;
  source_chunk_id?: number;
  suggested_documents?: DeepLink[];
  language: string;
}

export interface HeatmapNode {
  node_id: number;
  node_name: string;
  name_vi?: string;
  student_count: number;
  avg_mastery: number;
  total_wrong: number;
  total_attempts: number;
  wrong_rate: number;
}

// ─── Phase 2: Quiz Gen & Spaced Repetition ─────────────────────────────────

export interface GeneratedQuestion {
  id: number;
  node_id: number;
  node_name?: string;
  course_id: number;
  bloom_level: string;
  question_text: string;
  question_type: string;
  answer_options: { text: string; is_correct: boolean; explanation: string }[];
  explanation: string;
  source_quote: string;
  source_chunk_id?: number;
  language: string;
  status: "DRAFT" | "APPROVED" | "REJECTED" | "PUBLISHED";
  review_note?: string;
}

export interface DueReview {
  question_id: number;
  node_id?: number;
  next_review_date: string;
  interval_days: number;
  repetitions: number;
  question_text: string;
  question_type: string;
  node_name?: string;
}

export interface ReviewStats {
  due_today: number;
  upcoming: number;
  total_tracked: number;
  avg_easiness?: number;
  avg_repetitions?: number;
}

export interface KnowledgeNode {
  id: number;
  course_id: number;
  parent_id?: number;
  name: string;
  name_vi?: string;
  name_en?: string;
  description?: string;
  level: number;
  order_index: number;
  chunk_count: number;
  auto_generated?: boolean;
  source_content_id?: number;
}

// ─── Knowledge Graph ──────────────────────────────────────────────────────────

export type RelationType = "prerequisite" | "related" | "extends" | "parent_child" | "equivalent" | "contrasts_with";

export interface KnowledgeGraphNode {
  id: number;
  name: string;
  name_vi?: string;
  name_en?: string;
  description?: string;
  source_content_id?: number;
  source_content_title?: string;
  auto_generated: boolean;
  chunk_count: number;
  level: number;
  /** course_id is present on global graph nodes */
  course_id?: number;
}

export interface KnowledgeGraphEdge {
  source: number;
  target: number;
  relation_type: RelationType | string;
  strength: number;
  auto_generated: boolean;
  cross_course?: boolean;
  reason?: string;
}

export interface KnowledgeGraphResponse {
  course_id: number;
  nodes: KnowledgeGraphNode[];
  edges: KnowledgeGraphEdge[];
}

export interface ChunkItem {
  content_id?: number | null;
  course_id?: number;
  node_id?: number | null;
  modality?: string;
  id: number;
  chunk_text: string;
  chunk_index: number;
  source_type: string;
  page_number?: number;
  start_time_sec?: number;
  end_time_sec?: number;
  language: string;
}

export interface IndexInspection {
  contents: { content_id: number; chunks: number; unassigned: number; visual_chunks: number }[];
  contents_truncated: boolean;
  counts: { modality: string; chunks: number; unassigned: number }[];
  node_ids: number[];
  chunks: ChunkItem[];
  total: number;
  offset: number;
  limit: number;
}

export interface AIJobResponse {
  job_id: string;
  status: string;
}

export interface AIJobStatus<T = any> {
  job_id: string;
  status: "pending" | "processing" | "completed" | "failed";
  result?: T;
  error?: string;
}

// ─── Compact Graph (Consolidation) ───────────────────────────────────────

export interface ConsolidationGroup {
  survivor_id: number;
  absorbed_ids: number[];
  new_name: string;
  new_name_vi: string;
  new_description: string;
  new_keywords: string[];
  similarity: number;
  reason: string;
  /** "hard" | "soft" | "micro" */
  kind: string;
  /** Map of "<id>" → display name, including the survivor */
  old_names: Record<string, string>;
}

export interface ConsolidationPreview {
  course_id: number;
  total_nodes_before: number;
  total_nodes_after: number;
  reduction_percent: number;
  orphaned_ids: number[];
  orphaned_names: Record<string, string>;
  orphaned_count: number;
  groups: ConsolidationGroup[];
}

class AIService {
  // ─── Polling Jobs ────────────────────────────────────────────────────────
  
  async getJobStatus<T = any>(jobId: string): Promise<AIJobStatus<T>> {
    const res = await lmsApiClient.get(`/ai/jobs/${jobId}/status`);
    return res.data?.data ?? res.data;
  }

  /**
   * Wait for a Kafka-backed AI job over server-sent events. This deliberately
   * uses fetch instead of EventSource because the LMS API is bearer-token
   * protected and EventSource cannot attach an Authorization header.
   */
  async waitForJobCompletion<T = any>(jobId: string, signal?: AbortSignal): Promise<AIJobStatus<T>> {
    const token = await getAccessToken();
    const response = await fetch(`/lmsapiv1/ai/jobs/${encodeURIComponent(jobId)}/stream`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      credentials: "include",
      signal,
    });
    if (!response.ok || !response.body) {
      throw new Error("Unable to open the live generation stream.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let boundary = buffer.indexOf("\n\n");
        while (boundary >= 0) {
          const event = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          boundary = buffer.indexOf("\n\n");

          const data = event
            .split("\n")
            .filter((line) => line.startsWith("data:"))
            .map((line) => line.slice(5).trimStart())
            .join("\n");
          if (!data) continue;

          const status = JSON.parse(data) as AIJobStatus<T>;
          if (status.status === "completed" || status.status === "failed") return status;
        }
      }
    } finally {
      reader.releaseLock();
    }
    throw new Error("The live generation stream closed before completion.");
  }

  // ─── Diagnosis ─────────────────────────────────────────────────────────────

  async diagnoseWrongAnswer(
    attemptId: number,
    questionId: number,
    wrongAnswer: string,
    courseId: number
  ): Promise<AIJobResponse> {
    const res = await lmsApiClient.post(
      `/ai/attempts/${attemptId}/questions/${questionId}/diagnose`,
      {
        wrong_answer: wrongAnswer,
        course_id: courseId,
      }
    );
    return res.data?.data ?? res.data;
  }

  async getClassHeatmap(courseId: number): Promise<HeatmapNode[]> {
    const res = await lmsApiClient.get(`/courses/${courseId}/ai/heatmap`);
    return res.data?.data ?? res.data ?? [];
  }

  async getStudentHeatmap(courseId: number): Promise<HeatmapNode[]> {
    const res = await lmsApiClient.get(`/courses/${courseId}/ai/my-heatmap`);
    return res.data?.data ?? res.data ?? [];
  }

  // ─── Knowledge Nodes ──────────────────────────────────────────────────────

  async listKnowledgeNodes(courseId: number): Promise<KnowledgeNode[]> {
    const res = await lmsApiClient.get(`/courses/${courseId}/ai/nodes`);
    return res.data?.data ?? res.data ?? [];
  }

  async createKnowledgeNode(
    courseId: number,
    data: { name: string; name_vi?: string; description?: string; parent_id?: number }
  ): Promise<KnowledgeNode> {
    const res = await lmsApiClient.post(`/courses/${courseId}/ai/nodes`, data);
    return res.data?.data ?? res.data;
  }

  // ─── Quiz Generation ──────────────────────────────────────────────────────

  async generateQuiz(
    courseId: number,
    nodeId: number,
    options?: {
      bloom_levels?: string[];
      language?: string;
      questions_per_level?: number;
    }
  ): Promise<AIJobResponse> {
    const res = await lmsApiClient.post(`/courses/${courseId}/ai/generate-quiz`, {
      node_id: nodeId,
      ...options,
    });
    return res.data?.data ?? res.data;
  }

  async listDraftQuestions(courseId: number): Promise<GeneratedQuestion[]> {
    const res = await lmsApiClient.get(`/courses/${courseId}/ai/drafts`, {
      params: { _t: Date.now() }
    });
    return res.data?.data ?? res.data ?? [];
  }

  async approveQuestion(
    genId: number,
    quizId: number,
    reviewNote = ""
  ): Promise<void> {
    await lmsApiClient.post(`/ai/quiz-drafts/${genId}/approve`, {
      quiz_id: quizId,
      review_note: reviewNote,
    });
  }

  async rejectQuestion(genId: number, reviewNote: string): Promise<void> {
    await lmsApiClient.post(`/ai/quiz-drafts/${genId}/reject`, { review_note: reviewNote });
  }

  // ─── Spaced Repetition ────────────────────────────────────────────────────

  async getDueReviews(courseId: number): Promise<DueReview[]> {
    const res = await lmsApiClient.get(`/courses/${courseId}/ai/reviews/due`);
    return res.data?.data ?? res.data ?? [];
  }

  async recordReview(
    courseId: number,
    questionId: number,
    quality: 0 | 1 | 2 | 3 | 4 | 5,
    nodeId?: number
  ): Promise<void> {
    await lmsApiClient.post(`/courses/${courseId}/ai/reviews/record`, {
      question_id: questionId,
      quality,
      node_id: nodeId,
    });
  }

  async getReviewStats(courseId: number): Promise<ReviewStats> {
    const res = await lmsApiClient.get(`/courses/${courseId}/ai/reviews/stats`);
    return res.data?.data ?? res.data ?? { due_today: 0, upcoming: 0, total_tracked: 0 };
  }

  async getTotalDueReviews(): Promise<number> {
    const res = await lmsApiClient.get("/ai/reviews/total-due-today");
    const data = res.data?.data ?? res.data;
    return data?.due_today ?? 0;
  }


  async inspectCourseIndex(courseId: number, params: { content_id?: number; modality?: string; offset?: number; limit?: number }): Promise<IndexInspection> {
    const response = await lmsApiClient.get(`/courses/${courseId}/ai/index-inspection`, { params });
    return response.data?.data;
  }

  async getNodeChunks(courseId: number, nodeId: number): Promise<ChunkItem[]> {
      const res = await lmsApiClient.get(`/courses/${courseId}/ai/nodes/${nodeId}/chunks`)
      return res.data?.data ?? []
  }

  // ─── Knowledge Graph ───────────────────────────────────────────────────────

  async getKnowledgeGraph(courseId: number): Promise<KnowledgeGraphResponse> {
    const res = await lmsApiClient.get(`/courses/${courseId}/ai/knowledge-graph`);
    return res.data?.data ?? { course_id: courseId, nodes: [], edges: [] };
  }

  /**
   * Global knowledge graph - all courses, all nodes, all edges.
   * Used by Admin Dashboard and the global knowledge map page.
   * Requires the ai-service /ai/knowledge-graph/global endpoint
   * to be proxied by Go lms-service at /ai/knowledge-graph/global.
   */
  async getGlobalKnowledgeGraph(params?: {
    min_strength?: number;
    limit?: number;
  }): Promise<KnowledgeGraphResponse> {
    const res = await lmsApiClient.get(`/ai/knowledge-graph/global`, { params });
    return res.data?.data ?? { course_id: 0, nodes: [], edges: [] };
  }

  /**
   * Triggers a system-wide background task to discover and link
   * knowledge nodes across all courses.
   */
  async linkGlobalKnowledgeGraph(): Promise<{ status: string; message: string }> {
    const res = await lmsApiClient.post(`/ai/knowledge-graph/link-global`);
    return res.data?.data ?? res.data;
  }

  /**
   * Deletes a knowledge node across all databases (PG, Qdrant, Neo4j).
   */
  async deleteKnowledgeNode(courseId: number, nodeId: number): Promise<void> {
    await lmsApiClient.delete(`/courses/${courseId}/ai/nodes/${nodeId}`);
  }

  /** Delete the complete course graph and make every lecture indexable again. */
  async deleteAllKnowledgeNodes(courseId: number): Promise<{ contents_reset: number }> {
    const res = await lmsApiClient.delete(`/courses/${courseId}/ai/nodes`);
    return res.data?.data ?? res.data;
  }

  /**
   * Trigger an async Kafka job that scans zero-edge (isolated) nodes in a
   * course and connects them via LLM-enriched similarity matching.
   * Returns immediately with a job_id; result is pushed via ai.graph.status.
   */
  async linkIsolatedNodes(courseId: number): Promise<{ job_id: string; status: string; message: string }> {
    const res = await lmsApiClient.post(`/courses/${courseId}/ai/link-isolated`);
    return res.data?.data ?? res.data;
  }

  /**
   * Check current status of isolated node linking job for a course.
   */
  async getLinkIsolatedStatus(courseId: number): Promise<{ status: string; job_id: string; edges_created?: number; error?: string }> {
    const res = await lmsApiClient.get(`/courses/${courseId}/ai/link-isolated/status`);
    return res.data?.data ?? res.data;
  }

  /**
   * Trigger an async Kafka job that scans all nodes across all lectures/modules in a course,
   * connects disjoint components/clusters and isolated nodes via LLM-enriched semantic analysis.
   */
  async linkAllNodes(courseId: number): Promise<{ job_id: string; status: string; message?: string }> {
    const res = await lmsApiClient.post(`/courses/${courseId}/ai/link-all`);
    return res.data?.data ?? res.data;
  }

  /**
   * Check current status of the full graph linking job for a course.
   */
  async getLinkAllStatus(courseId: number): Promise<{ status: string; job_id: string; edges_created?: number; error?: string }> {
    const res = await lmsApiClient.get(`/courses/${courseId}/ai/link-all/status`);
    return res.data?.data ?? res.data;
  }


  /**
   * Create a new directed edge or update the relation_type/strength of an
   * existing one between two knowledge nodes. Idempotent.
   */
  async upsertGraphEdge(courseId: number, payload: {
    source_node_id: number;
    target_node_id: number;
    relation_type: string;
    strength?: number;
    reason?: string;
    bidirectional?: boolean;
  }): Promise<{ source_node_id: number; target_node_id: number; relation_type: string; strength: number }> {
    const res = await lmsApiClient.post(`/courses/${courseId}/ai/graph/edge`, payload);
    return res.data?.data ?? res.data;
  }

  /**
   * Delete a specific edge (or all edges between a pair when relation_type is
   * omitted) from PG and Neo4j.
   */
  async deleteGraphEdge(courseId: number, payload: {
    source_node_id: number;
    target_node_id: number;
    relation_type?: string;
  }): Promise<void> {
    await lmsApiClient.delete(`/courses/${courseId}/ai/graph/edge`, { data: payload });
  }

  // ─── Compact Graph (intelligent node consolidation) ──────────────────────

  /**
   * Dry-run preview of the merge plan. Mutates nothing on the server.
   */
  async previewGraphConsolidation(courseId: number): Promise<ConsolidationPreview> {
    const res = await lmsApiClient.get(
      `/courses/${courseId}/ai/consolidate-graph/preview`
    );
    return (
      res.data?.data ?? res.data ?? {
        course_id: courseId,
        total_nodes_before: 0,
        total_nodes_after: 0,
        reduction_percent: 0,
        orphaned_ids: [],
        orphaned_names: {},
        orphaned_count: 0,
        groups: [],
      }
    );
  }

  /**
   * Enqueue a "Compact Graph" Kafka job. Returns a job ID for polling
   * via getJobStatus().
   */
  async triggerGraphConsolidation(
    courseId: number,
    selectedSurvivorIds?: number[]
  ): Promise<{ job_id: string; status: string; message?: string }> {
    const res = await lmsApiClient.post(`/courses/${courseId}/ai/consolidate-graph`, {
      selected_survivor_ids: selectedSurvivorIds,
    });
    return res.data?.data ?? res.data;
  }

  /**
   * Quick Action Panel - generate 1–2 ultra-short MCQ "Concept Check"
   * questions tied to a micro-lesson body or knowledge node.
   */
  async generateConceptCheck(req: ConceptCheckRequest): Promise<ConceptCheckResponse> {
    const res = await lmsApiClient.post(`/ai/concept-check`, {
      text_chunk: req.text_chunk ?? "",
      node_id: req.node_id ?? null,
      course_id: req.course_id ?? null,
      count: req.count ?? 2,
      language: req.language ?? "vi",
    });
    return res.data?.data ?? res.data;
  }
}

// ─── Quick Action Panel - Concept Check ───────────────────────────────

export interface ConceptCheckRequest {
  text_chunk?: string;
  node_id?: number | null;
  course_id?: number | null;
  count?: number;
  language?: "vi" | "en";
}

export interface ConceptCheckOption {
  text: string;
  is_correct: boolean;
  explanation: string;
}

export interface ConceptCheckQuestion {
  question_text: string;
  question_type: string;
  answer_options: ConceptCheckOption[];
}

export interface ConceptCheckResponse {
  node_id?: number | null;
  questions: ConceptCheckQuestion[];
}

// ─── Quiz Smart Import ─────────────────────────────────────────────────────────

/** A single question parsed from raw text by the AI. */
export interface ParsedQuestion {
  question_type: "SINGLE_CHOICE" | "MULTIPLE_CHOICE" | "FILL_BLANK_TEXT" | "FILL_BLANK_DROPDOWN" | "SHORT_ANSWER" | "ESSAY" | "FILE_UPLOAD";
  question_text: string;
  points: number;
  order_index: number;
  explanation: string;
  is_required: boolean;
  answer_options: { option_text: string; is_correct: boolean; order_index: number; blank_id?: number | null }[];
  correct_answers: { answer_text: string; blank_id?: number; case_sensitive: boolean; exact_match: boolean }[];
  settings: { blank_count: number; blanks: { blank_id: number; placeholder?: string }[] } | null;
  /** Client-only: for preview tracking */
  preview_id?: number;
  /** File-import: illustrative figures auto-matched to this question. */
  suggested_images?: { id: string; url?: string; caption?: string }[];
}

export interface ParseQuizTextResponse {
  questions: ParsedQuestion[];
  count: number;
  status: string;
}

// Extend AIService inline - kept as a class method via module augmentation is simpler:
// This function is exported standalone so it can be imported directly.
export interface ParseQuizFileResponse extends ParseQuizTextResponse {
  source: { file_name?: string; file_type?: string; page_count?: number; ocr_pages?: number };
  extracted_images: { id?: string; url?: string; caption?: string; page_number?: number }[];
  unused_image_ids?: string[];
}

/**
 * Smart quiz import from ANY document (PDF scan/text, Word, Excel, PPTX,
 * Markdown, image photo) - multipart through the lms-service AI proxy.
 */
export async function parseQuizFile(
  file: File,
  pointsPerQuestion = 10,
  language: "vi" | "en" = "vi"
): Promise<ParseQuizFileResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("points_per_question", String(pointsPerQuestion));
  formData.append("language", language);
  const response = await lmsApiClient.post("/ai/quizzes/parse-file", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 300_000, // OCR + multi-question parse can take a while
  });
  return response.data.data as ParseQuizFileResponse;
}

export async function parseQuizText(
  rawText: string,
  pointsPerQuestion = 10,
  language: "vi" | "en" = "vi",
): Promise<ParseQuizTextResponse> {
  const response = await lmsApiClient.post("/ai/quizzes/parse-text", {
    raw_text: rawText,
    points_per_question: pointsPerQuestion,
    language,
  });
  return response.data.data as ParseQuizTextResponse;
}

export const aiService = new AIService();
export default aiService;
