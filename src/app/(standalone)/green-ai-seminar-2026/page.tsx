import type { Metadata } from "next";
import { GreenAiSeminarClient } from "./components/GreenAiSeminarClient";

export const metadata: Metadata = {
  title: "Green AI Seminar & Workshop 2026 | HPCC × Big Data Club HCMUT",
  description:
    "Đăng ký tham gia chương trình Fundamentals of Green AI & Optimizing LLMs for Edge Devices (22–24/12/2026 tại phòng 103, tòa C6, ĐH Bách Khoa TP.HCM, cơ sở 1) do GS. Hà Hoài Phương (UiT) giảng dạy.",
  openGraph: {
    title: "Green AI Seminar & Workshop 2026",
    description:
      "Fundamentals of Green AI & Optimizing LLMs for Edge Devices — 22–24 Dec 2026 in Room 103, Building C6, HCMUT Campus 1.",
    type: "website",
  },
};

export default function GreenAiSeminar2026Page() {
  return <GreenAiSeminarClient />;
}
