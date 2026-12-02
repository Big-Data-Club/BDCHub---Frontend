"use client";

import { useEffect, useState } from "react";
import type { AIReference } from "@/types";
import { positiveSourceId, referenceTimeRange } from "@/lib/agent-reference-location";
import { resolveReferenceLocation, type ReferenceLocation } from "@/services/lms/referenceService";

type PreviewState = { status: "loading" | "ready" | "unavailable"; location?: ReferenceLocation; reference?: AIReference | null };

export function useReferencePreview(reference: AIReference | null, readOnly: boolean): PreviewState {
  const [state, setState] = useState<PreviewState>({ status: "loading" });
  useEffect(() => {
    let active = true;
    setState({ status: "loading" });
    if (!reference) return;
    if (readOnly || reference.source_type === "web" || !positiveSourceId(reference.content_id)) {
      setState({ status: "ready", reference });
      return;
    }
    resolveReferenceLocation(reference.content_id!, reference.page_number, referenceTimeRange(reference.start_time_sec, reference.end_time_sec)).then(
      location => { if (active) setState({ status: "ready", location, reference }); },
      () => { if (active) setState({ status: "unavailable", reference }); },
    );
    return () => { active = false; };
  }, [reference, readOnly]);
  return state.reference === reference ? state : { status: "loading" as const };
}
