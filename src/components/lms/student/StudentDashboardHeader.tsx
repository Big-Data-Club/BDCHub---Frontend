"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import { GhostBtn, GridBackground } from "@/components/lms/shared";
import { CourseProgressAndGoalCard } from "./CourseProgressAndGoalCard";
import type { RecommendationItem } from "@/services/lms/recommendationService";

interface FocusCourse {
  course_id: number;
  course_title?: string;
  progress_percent?: number;
}

interface StudentDashboardHeaderProps {
  focusCourse: FocusCourse | null;
  focusRecommendation: RecommendationItem | null;
  totalCount: number;
  completedCount: number;
  inProgressCount: number;
  notStartedCount: number;
  completedPercent: number;
  inProgressPercent: number;
  notStartedPercent: number;
  loadingEnrolled: boolean;
  loadAllData: () => void;
  onNavigateToCourse: (courseId: number) => void;
  onNavigateToDiscover: () => void;
}

export function StudentDashboardHeader({
  focusCourse,
  focusRecommendation,
  totalCount,
  completedCount,
  inProgressCount,
  notStartedCount,
  completedPercent,
  inProgressPercent,
  notStartedPercent,
  loadingEnrolled,
  loadAllData,
  onNavigateToCourse,
  onNavigateToDiscover,
}: StudentDashboardHeaderProps) {
  return (
    <div className="@container/dashboard-header relative w-full overflow-hidden border-b border-slate-200/80 dark:border-blue-500/15 bg-white/20 dark:bg-[#070E1C]/20 backdrop-blur-xs py-4 md:py-5">
      <GridBackground />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 @lg/dashboard-header:px-6 @5xl/dashboard-header:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @5xl/dashboard-header:items-center @5xl/dashboard-header:px-8">
        <div className="min-w-0">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Tổng quan học tập
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 font-medium">
            Theo dõi tiến độ, phân tích và tối ưu hóa lộ trình học tập của bạn.
          </p>
          <div className="mt-3.5">
            <GhostBtn
              size="sm"
              icon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={loadAllData}
              className="active:scale-95 border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-[#0D192E]/60 backdrop-blur-xs font-semibold"
            >
              Làm mới dữ liệu
            </GhostBtn>
          </div>
        </div>

        <div className="min-w-0">
          <CourseProgressAndGoalCard
            focusCourse={focusCourse}
            focusRecommendation={focusRecommendation}
            totalCount={totalCount}
            completedCount={completedCount}
            inProgressCount={inProgressCount}
            notStartedCount={notStartedCount}
            completedPercent={completedPercent}
            inProgressPercent={inProgressPercent}
            notStartedPercent={notStartedPercent}
            loading={loadingEnrolled}
            onNavigateToCourse={onNavigateToCourse}
            onNavigateToDiscover={onNavigateToDiscover}
          />
        </div>
      </div>
    </div>
  );
}
