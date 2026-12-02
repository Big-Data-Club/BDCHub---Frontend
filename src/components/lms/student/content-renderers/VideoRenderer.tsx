"use client";

import { useCallback, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { referenceVideoRange } from "@/lib/agent-reference-location";
import { ContentItem, EmptyState, extractYouTubeId, extractVimeoId, buildFileUrl, DownloadLink } from "./utils";
import { useSetPageContext } from "@/hooks/common/usePageContext";

interface VideoRendererProps {
  content: ContentItem;
}

export function VideoRenderer({ content }: VideoRendererProps) {
  const videoUrl = content.metadata?.video_url || content.metadata?.url || "";
  const filePath = content.metadata?.file_path || content.file_path;
  const fileUrl = buildFileUrl(filePath);
  const searchParams = useSearchParams();
  const time = referenceVideoRange(content.id, searchParams.get("contentId"), searchParams.get("sourceStart"), searchParams.get("sourceEnd"));
  const start = time?.start;
  const player = useRef<HTMLVideoElement>(null);
  const { patchPageContext } = useSetPageContext();

  const youtubeId = extractYouTubeId(videoUrl);
  const vimeoId = youtubeId ? null : extractVimeoId(videoUrl);

  const seekSource = useCallback(() => {
    const video = player.current;
    if (video && start !== undefined && video.readyState >= 1 && Number.isFinite(video.duration)) {
      video.currentTime = Math.min(start, Math.max(0, video.duration - 0.1));
    }
  }, [start]);
  useEffect(() => {
    seekSource();
  }, [content.id, fileUrl, seekSource]);

  // Declare the media kind so the agent knows the lesson is a video and
  // should rely on its indexed transcript (search_course_materials).
  useEffect(() => {
    if (!videoUrl && !fileUrl) return;
    patchPageContext({
      extra: {
        mediaHost: youtubeId ? "youtube" : vimeoId ? "vimeo" : "file",
      },
    });
  }, [youtubeId, vimeoId, videoUrl, fileUrl, patchPageContext]);

  if (!videoUrl && !fileUrl) {
    return (
      <EmptyState message="Video chưa được cấu hình." />
    );
  }

  if (youtubeId) {
    return (
      <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-2xl shadow-sm bg-black">
        <iframe
          className="absolute inset-0 w-full h-full"
          src={`https://www.youtube.com/embed/${youtubeId}${start !== undefined ? `?start=${Math.floor(start)}` : ""}`}
          title={content.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (vimeoId) {
    return (
      <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-2xl shadow-sm bg-black">
        <iframe
          className="absolute inset-0 w-full h-full"
          src={`https://player.vimeo.com/video/${vimeoId}${start !== undefined ? `#t=${Math.floor(start)}s` : ""}`}
          title={content.title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  // Native video file
  if (fileUrl) {
    return (
      <div className="space-y-3">
        <video
          ref={player}
          onLoadedMetadata={seekSource}
          controls
          className="w-full rounded-2xl shadow-sm bg-black"
          src={fileUrl}
        >
          Trình duyệt của bạn không hỗ trợ video.
        </video>
        <DownloadLink href={fileUrl.replace("/serve/", "/download/")} label="Tải xuống video" />
      </div>
    );
  }

  return <EmptyState message="Định dạng video không được hỗ trợ." />;
}
