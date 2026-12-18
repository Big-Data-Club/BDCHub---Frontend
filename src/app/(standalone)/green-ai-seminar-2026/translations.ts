import {
  Lang,
  ProgramTrackId,
  ReadinessId,
  RoleOptionId,
  ScheduleFitId,
  ValidationMessages,
} from "./types";

export interface ScheduleEntry {
  date: string;
  time: string;
  title: string;
  detail: string;
}

export interface SeminarCopy extends ValidationMessages {
  langButton: string;
  langHint: string;
  posterBadge: string;
  posterTitle: string;
  posterSubtitle: string;
  posterVenue: string;
  posterDate: string;
  posterSpeakerName: string;
  posterSpeakerOrg: string;
  freeRegistration: string;
  stepsTwo: [string, string];
  stepsThree: [string, string, string];
  draftRestored: string;
  step1Heading: string;
  step1Lead: string;
  programHeading: string;
  schedule: ScheduleEntry[];
  pairingNote: string;
  benefitHeading: string;
  benefits: string[];
  workshopPolicyHeading: string;
  workshopPolicyDesc: string;
  prepareHeading: string;
  prepareItems: string[];
  dataUsageHeading: string;
  dataUsageDesc: string;
  consentHeading: string;
  consentLabel: string;
  step2Heading: string;
  step2Desc: string;
  q1Label: string;
  q1Ph: string;
  q2Label: string;
  q2Helper: string;
  q2Ph: string;
  q3Label: string;
  q3Options: { id: RoleOptionId; label: string }[];
  q3OtherPh: string;
  q4Label: string;
  q4Helper: string;
  q4Ph: string;
  q5Label: string;
  q5Optional: string;
  q5Helper: string;
  q5Ph: string;
  q6Label: string;
  q6Options: {
    id: ProgramTrackId;
    label: string;
    hint: string;
    actionBadge: string;
  }[];
  step3Heading: string;
  step3Subheading: string;
  step3Desc1: string;
  step3Desc2: string;
  q7Label: string;
  q7Helper: string;
  q7Ph: string;
  q8Label: string;
  q8Helper: string;
  q8Ph: string;
  q9Label: string;
  q9Helper: string;
  q9Ph: string;
  q10Label: string;
  q10Helper: string;
  q10Options: { id: ScheduleFitId; label: string }[];
  q11Label: string;
  q11Options: { id: ReadinessId; label: string }[];
  q12Label: string;
  q12Optional: string;
  q12Helper: string;
  q12Ph: string;
  btnBack: string;
  btnContinue: string;
  btnContinueWorkshop: string;
  btnSubmit: string;
  btnSubmitting: string;
  validationBanner: string;
  submitError: string;
  successTag: string;
  successTitle: string;
  successParagraph1: string;
  successParagraph2: string;
  successMaterialsPrompt: string;
  successMaterialsCta: string;
  successFooterNote: string;
  successEmailSentNote: string;
  successEmailFallbackNote: string;
  successTrackLabel: string;
  successEmailLabel: string;
  alreadyTag: string;
  alreadyTitle: string;
  alreadyDesc: string;
  btnRegisterAnother: string;
  btnReturnHome: string;
  footerContactHeading: string;
  footerOtherFormsLabel: string;
}

export const SEMINAR_COPY: Record<Lang, SeminarCopy> = {
  vi: {
    langButton: "EN",
    langHint: "Switch to English",
    posterBadge: "GREEN AI",
    posterTitle: "Seminar & Workshop",
    posterSubtitle: "Nền tảng Green AI và tối ưu LLM trên thiết bị biên",
    posterVenue: "ĐH Bách khoa TP.HCM · Cơ sở 1",
    posterDate: "22–25/12/2026",
    posterSpeakerName: "GS. Hà Hoài Phương",
    posterSpeakerOrg: "Đại học Bắc Cực Na Uy (UiT)",
    freeRegistration: "Tham dự miễn phí",
    stepsTwo: ["Chương trình", "Đăng ký"],
    stepsThree: [
      "Chương trình",
      "Đăng ký",
      "Workshop",
    ],
    draftRestored: "Đã khôi phục nội dung bạn đang điền dở trước đó.",
    step1Heading:
      "Đăng ký tham gia: Fundamentals of Green AI & Optimizing LLMs for Edge Devices",
    step1Lead:
      "Chương trình do GS. Hà Hoài Phương — Đại học Bắc Cực Na Uy (UiT) trực tiếp giảng dạy tại HCMUT, dành cho các bạn quan tâm đến việc làm cho mô hình AI nhỏ gọn hơn, chạy hiệu quả hơn và tiết kiệm năng lượng hơn.",
    programHeading: "Lịch chương trình",
    schedule: [
      {
        date: "22–23/12/2026",
        time: "08:30 – 11:50",
        title: "Seminar",
        detail:
          "Đo hiệu năng, năng lượng và tìm hiểu quantization, pruning, distillation.",
      },
      {
        date: "24/12/2026",
        time: "08:30 – 11:45",
        title: "Workshop",
        detail:
          "Nén LLM theo cặp trên Colab, đánh giá chất lượng và đo kiểm từ xa trên Jetson Orin NX của UiT.",
      },
      {
        date: "25/12/2026",
        time: "09:00 – 10:00",
        title: "Chia sẻ kết quả Workshop",
        detail: "Trình bày và trao đổi kết quả thực hành.",
      },
    ],
    pairingNote: "Workshop làm theo cặp, ghép nhóm ngày 22/12. Dành khoảng 1 giờ mỗi chiều 22 và 23/12 để làm bài chuẩn bị.",
    benefitHeading: "Điểm nhấn chương trình",
    benefits: [
      "Kiến thức nền tảng về Green AI & tối ưu hóa LLM",
      "Thực hành trực tiếp trên Google Colab",
      "Đo kiểm thực tế trên Jetson Orin NX (UiT)",
    ],
    workshopPolicyHeading: "Về đăng ký Workshop",
    workshopPolicyDesc: "Workshop nhận tối đa 30 người, xét theo mục tiêu học, kinh nghiệm và lịch tham gia. Ban tổ chức gửi kết quả qua email.",
    prepareHeading: "Chuẩn bị cho Workshop",
    prepareItems: [
      "Mang theo laptop cá nhân.",
      "Có tài khoản Google nếu đăng ký Workshop.",
      "Đọc tài liệu và làm phần chuẩn bị trước buổi học (pre-task) theo hướng dẫn.",
      "Slide và phiếu bài tập sử dụng tiếng Anh.",
    ],
    dataUsageHeading: "Sử dụng thông tin đăng ký",
    dataUsageDesc: "HPC Lab và Big Data Club dùng câu trả lời để tổ chức lớp, xét đăng ký Workshop, chuẩn bị nội dung và gửi thông báo.",
    consentHeading: "Xác nhận",
    consentLabel: "Tôi đã đọc thông tin chương trình và đồng ý cho ban tổ chức sử dụng câu trả lời theo mục đích trên.",
    step2Heading: "Thông tin đăng ký",
    step2Desc: "Điền thông tin để nhận xác nhận qua email.",
    q1Label: "1. Họ và tên của bạn",
    q1Ph: "Nguyễn Văn A",
    q2Label: "2. Email liên hệ",
    q2Helper: "Thông tin tham dự và kết quả đăng ký Workshop được gửi qua email này.",
    q2Ph: "ten.ban@hcmut.edu.vn",
    q3Label: "3. Hiện tại, bạn đang là:",
    q3Options: [
      { id: "undergrad", label: "Sinh viên đại học" },
      { id: "master", label: "Học viên cao học" },
      { id: "phd", label: "Nghiên cứu sinh" },
      { id: "lecturer", label: "Giảng viên" },
      { id: "other", label: "Khác" },
    ],
    q3OtherPh: "Nhập vai trò / công việc hiện tại của bạn…",
    q4Label: "4. Trường hoặc đơn vị công tác",
    q4Helper: "Ghi thêm khoa, ngành hoặc lĩnh vực làm việc.",
    q4Ph: "VD: ĐH Bách Khoa TP.HCM — Khoa Khoa học & Kỹ thuật Máy tính",
    q5Label: "5. Bạn muốn trao đổi chủ đề hoặc câu hỏi nào ở Seminar?",
    q5Optional: "Không bắt buộc",
    q5Helper: "",
    q5Ph: "Chia sẻ chủ đề hoặc câu hỏi bạn quan tâm…",
    q6Label: "6. Bạn muốn tham gia phần nào?",
    q6Options: [
      {
        id: "seminar_only",
        label: "Seminar ngày 22 và 23/12.",
        hint: "Tham dự hai buổi Seminar lý thuyết và thảo luận cùng diễn giả.",
        actionBadge: "Gửi biểu mẫu ngay",
      },
      {
        id: "seminar_and_workshop",
        label: "Seminar và Workshop, gồm các hoạt động từ ngày 22 đến 25/12.",
        hint: "Bao gồm Seminar, bài chuẩn bị chiều 22–23/12, thực hành Jetson Orin NX ngày 24/12 và chia sẻ kết quả 25/12.",
        actionBadge: "Chuyển đến phần chia sẻ Workshop",
      },
    ],
    step3Heading: "Đăng ký Workshop",
    step3Subheading: "Để buổi thực hành phù hợp hơn với bạn",
    step3Desc1: "Chia sẻ ngắn về kinh nghiệm và điều bạn muốn thực hành để ban tổ chức xét đăng ký, ghép cặp và chuẩn bị hỗ trợ.",
    step3Desc2: "Bạn có thể viết khoảng 3–5 câu cho mỗi phần. Chưa có đề tài cụ thể, bạn có thể nêu ý tưởng muốn thử.",
    q7Label: "7. Bạn muốn tối ưu mô hình cho bài toán nào?",
    q7Helper: "Nêu ý tưởng, thiết bị dự định dùng và khó khăn bạn muốn giải quyết.",
    q7Ph: "Mô tả bài toán, thiết bị mục tiêu hoặc khó khăn bạn đang quan tâm…",
    q8Label: "8. Bạn đã dùng Python, Colab hoặc mô hình AI như thế nào?",
    q8Helper: "Kể ngắn về kinh nghiệm đã có hoặc phần cần hướng dẫn nếu mới bắt đầu.",
    q8Ph: "Chia sẻ kinh nghiệm với Python, Colab hoặc mô hình AI của bạn…",
    q9Label: "9. Bạn muốn tự làm được gì sau Workshop?",
    q9Helper: "Nêu kết quả bạn mong muốn và dự định áp dụng.",
    q9Ph: "Điều bạn kỳ vọng tự làm được sau Workshop và hướng áp dụng…",
    q10Label: "10. Bạn có thể tham gia đủ lịch Workshop không?",
    q10Helper: "Gồm Seminar 22–23/12, khoảng 1 giờ chuẩn bị mỗi chiều, thực hành sáng 24/12 và chia sẻ sáng 25/12.",
    q10Options: [
      {
        id: "full",
        label: "Mình có thể tham gia đầy đủ và dành thời gian làm bài chuẩn bị.",
      },
      {
        id: "mostly",
        label:
          "Mình tham gia được phần lớn, nhưng có một vài thời điểm bị trùng lịch.",
      },
      {
        id: "check_later",
        label: "Mình cần kiểm tra lại lịch trước khi xác nhận.",
      },
    ],
    q11Label: "11. Bạn đã có laptop và tài khoản Google chưa?",
    q11Options: [
      {
        id: "ready",
        label:
          "Mình có laptop, tài khoản Google và có thể làm phần chuẩn bị theo hướng dẫn.",
      },
      {
        id: "need_guidance",
        label:
          "Mình có laptop và tài khoản Google, nhưng có thể cần hỗ trợ khi làm phần chuẩn bị.",
      },
      {
        id: "need_equipment",
        label: "Mình còn cần hỗ trợ về laptop hoặc tài khoản Google.",
      },
    ],
    q12Label: "12. Bạn cần hỗ trợ gì thêm?",
    q12Optional: "Không bắt buộc",
    q12Helper: "Ví dụ: trùng lịch, thiết bị hoặc bài chuẩn bị.",
    q12Ph: "Ghi chú thêm cho Ban Tổ Chức (nếu có)…",
    btnBack: "Quay lại",
    btnContinue: "Điền thông tin đăng ký",
    btnContinueWorkshop: "Tiếp tục phần Workshop",
    btnSubmit: "Gửi đăng ký",
    btnSubmitting: "Đang gửi đăng ký…",
    validationBanner: "Vui lòng kiểm tra lại các mục còn thiếu bên dưới.",
    submitError: "Không thể gửi đăng ký lúc này. Vui lòng thử lại sau.",
    errConsent: "Bạn cần đồng ý xác nhận thông tin chương trình để tiếp tục.",
    errFullName: "Vui lòng nhập họ và tên của bạn.",
    errEmailRequired: "Vui lòng nhập email liên hệ.",
    errEmailFormat: "Địa chỉ email chưa đúng định dạng.",
    errRole: "Vui lòng chọn vai trò hiện tại của bạn.",
    errRoleOther: "Vui lòng ghi rõ thông tin ở mục Khác.",
    errAffiliation: "Vui lòng nhập trường/đơn vị và khoa/ngành đang theo học hoặc làm việc.",
    errProgramTrack: "Vui lòng chọn phần chương trình bạn muốn tham gia.",
    errWsProblemIdea: "Vui lòng chia sẻ bài toán hoặc ý tưởng bạn quan tâm.",
    errWsPriorExperience: "Vui lòng chia sẻ kinh nghiệm của bạn với Python/Colab/AI.",
    errWsExpectedOutcome: "Vui lòng chia sẻ điều bạn muốn tự làm được sau Workshop.",
    errWsScheduleFit: "Vui lòng chọn mức độ sắp xếp thời gian tham gia.",
    errWsReadiness: "Vui lòng chọn tình trạng chuẩn bị laptop và tài khoản Google.",
    successTag: "Đã nhận được phản hồi • Vui lòng chờ xác nhận",
    successTitle: "Cảm ơn bạn đã đăng ký và chia sẻ với chương trình!",
    successParagraph1:
      "Ban tổ chức đã ghi nhận đăng ký của bạn. Thông tin chi tiết tham gia, phòng học và hướng dẫn chuẩn bị sẽ được gửi qua email bạn đã điền.",
    successParagraph2:
      "Nếu đăng ký Workshop, bạn sẽ nhận thêm thông báo kết quả xét đăng ký. Suất tham gia Workshop được xác nhận qua email.",
    successMaterialsPrompt:
      "Bạn có thể xem trước tài liệu và hướng dẫn làm phần pre-task tại đây:",
    successMaterialsCta: "Tài liệu chương trình và hướng dẫn chuẩn bị",
    successFooterNote: "Bạn nhớ kiểm tra email để cập nhật thông tin nhé!",
    successEmailSentNote:
      "Email xác nhận đã tiếp nhận đăng ký đang được gửi tới hộp thư của bạn. Vui lòng chờ email xác nhận (confirm) chính thức từ Ban Tổ Chức.",
    successEmailFallbackNote:
      "Đăng ký đã được lưu vào hệ thống Google Drive của Ban Tổ Chức. Vui lòng chờ email xác nhận (confirm) chính thức từ Ban Tổ Chức.",
    successTrackLabel: "Phần đăng ký",
    successEmailLabel: "Email nhận thông báo",
    alreadyTag: "Đã ghi nhận trước đó",
    alreadyTitle: "Bạn đã hoàn tất đăng ký từ thiết bị này",
    alreadyDesc:
      "Thông tin đăng ký của bạn đã được lưu lại. Vui lòng kiểm tra hộp thư để theo dõi thông báo và chờ email xác nhận (confirm) chính thức từ Ban Tổ Chức.",
    btnRegisterAnother: "Đăng ký biểu mẫu khác",
    btnReturnHome: "Về trang chủ BDC Hub",
    footerContactHeading: "Liên hệ Ban Tổ Chức",
    footerOtherFormsLabel: "Các form khác",
  },
  en: {
    langButton: "VI",
    langHint: "Chuyển sang Tiếng Việt",
    posterBadge: "GREEN AI",
    posterTitle: "Seminar & Workshop",
    posterSubtitle: "Fundamentals of Green AI & Optimizing LLMs for Edge Devices",
    posterVenue: "HCMUT · Campus 1",
    posterDate: "22–25 DECEMBER, 2026",
    posterSpeakerName: "Prof. Ha Hoai Phuong",
    posterSpeakerOrg: "UiT The Arctic University of Norway",
    freeRegistration: "Free Registration",
    stepsTwo: ["Program", "Registration"],
    stepsThree: [
      "Program",
      "Registration",
      "Workshop",
    ],
    draftRestored: "Your previous draft progress has been restored.",
    step1Heading:
      "Register: Fundamentals of Green AI & Optimizing LLMs for Edge Devices",
    step1Lead:
      "Taught in person at HCMUT by Prof. Ha Hoai Phuong — UiT The Arctic University of Norway, for learners interested in making AI models smaller, faster, and more energy-efficient.",
    programHeading: "Schedule",
    schedule: [
      {
        date: "22–23 Dec 2026",
        time: "08:30 – 11:50",
        title: "Seminar",
        detail:
          "Measure model performance and energy use; explore quantization, pruning and distillation.",
      },
      {
        date: "24 Dec 2026",
        time: "08:30 – 11:45",
        title: "Workshop",
        detail:
          "Work in pairs on Colab to compress an LLM, evaluate quality and benchmark remotely on UiT’s Jetson Orin NX.",
      },
      {
        date: "25 Dec 2026",
        time: "09:00 – 10:00",
        title: "Workshop Results Sharing",
        detail: "Present and discuss the results.",
      },
    ],
    pairingNote: "Workshop pairs are formed on 22 Dec. Allow about one hour each afternoon on 22 and 23 Dec for the pre-task.",
    benefitHeading: "Key Benefits",
    benefits: [
      "Green AI & LLM optimization skills",
      "Hands-on practice with Google Colab",
      "Real benchmarks on Jetson Orin NX (UiT)",
    ],
    workshopPolicyHeading: "About Workshop Registration",
    workshopPolicyDesc: "The Workshop has 30 places. Applications are reviewed based on learning goals, experience and availability. Results are sent by email.",
    prepareHeading: "Workshop preparation",
    prepareItems: [
      "Bring your personal laptop.",
      "Have a Google account if applying for the Workshop.",
      "Read the materials and complete the pre-task as instructed.",
      "Slides and worksheets are in English.",
    ],
    dataUsageHeading: "Use of registration information",
    dataUsageDesc: "HPC Lab and Big Data Club use your answers to organize sessions, review Workshop applications, prepare teaching materials and send updates.",
    consentHeading: "Confirmation",
    consentLabel: "I have read the program information and agree to the use of my answers for the purposes above.",
    step2Heading: "Registration Information",
    step2Desc: "Enter your details to receive confirmation by email.",
    q1Label: "1. Your Full Name",
    q1Ph: "Nguyen Van A",
    q2Label: "2. Contact Email",
    q2Helper: "Attendance details and Workshop results will be sent here.",
    q2Ph: "your.name@hcmut.edu.vn",
    q3Label: "3. Currently, you are:",
    q3Options: [
      { id: "undergrad", label: "Undergraduate student" },
      { id: "master", label: "Master's student" },
      { id: "phd", label: "PhD candidate" },
      { id: "lecturer", label: "Lecturer / Faculty" },
      { id: "other", label: "Other" },
    ],
    q3OtherPh: "Specify your current role…",
    q4Label: "4. Where are you currently studying or working?",
    q4Helper:
      "Include your university/organization and faculty, major, or field of work.",
    q4Ph: "e.g. HCMUT — Faculty of Computer Science and Engineering",
    q5Label: "5. What would you like to discuss at the Seminar?",
    q5Optional: "Optional",
    q5Helper: "",
    q5Ph: "Share a topic or question you are interested in…",
    q6Label: "6. Which part of the program would you like to register for?",
    q6Options: [
      {
        id: "seminar_only",
        label: "Seminar on 22 & 23 December.",
        hint: "Attend the two Seminar sessions covering theory, efficiency metrics, and open problems.",
        actionBadge: "Submit form now",
      },
      {
        id: "seminar_and_workshop",
        label: "Seminar and Workshop (full activities from 22 to 25 December).",
        hint: "Includes the Seminar, afternoon pre-tasks on 22–23 Dec, Jetson Orin NX Workshop on 24 Dec, and sharing on 25 Dec.",
        actionBadge: "Continue to Workshop section",
      },
    ],
    step3Heading: "Workshop application",
    step3Subheading: "Helping us tailor the hands-on session for you",
    step3Desc1: "Tell us about your experience and what you want to try. This helps us review applications, form pairs and prepare support.",
    step3Desc2: "Around 3–5 sentences per answer is enough. An idea you want to explore is welcome.",
    q7Label: "7. What would you like to optimize an AI model for?",
    q7Helper: "Describe your idea, target device and the problem you want to solve.",
    q7Ph: "Describe the problem, target device, or challenges you expect…",
    q8Label: "8. How have you used Python, Colab or AI models?",
    q8Helper: "Describe your experience, or where you would need guidance as a beginner.",
    q8Ph: "Share your experience with Python, Colab, or AI models…",
    q9Label: "9. What would you like to do independently after the Workshop?",
    q9Helper: "Tell us what result you hope for and how you would use it.",
    q9Ph: "What you aim to accomplish independently and how you will apply it…",
    q10Label: "10. Can you attend the full Workshop schedule?",
    q10Helper:
      "Activities include morning Seminars on 22 & 23 Dec, ~1 hour of afternoon pre-task each day, the Workshop on 24 Dec morning, and results sharing 09:00–10:00 on 25 Dec.",
    q10Options: [
      {
        id: "full",
        label:
          "I can attend all sessions and dedicate time to the preparation tasks.",
      },
      {
        id: "mostly",
        label:
          "I can attend most sessions, with a few minor schedule overlaps.",
      },
      {
        id: "check_later",
        label: "I need to double-check my schedule before confirming.",
      },
    ],
    q11Label: "11. Do you have a laptop and a Google account?",
    q11Options: [
      {
        id: "ready",
        label:
          "I have a laptop, a Google account, and can complete the pre-task following instructions.",
      },
      {
        id: "need_guidance",
        label:
          "I have a laptop and a Google account, though I may need support with the pre-task.",
      },
      {
        id: "need_equipment",
        label: "I still need support with a laptop or a Google account.",
      },
    ],
    q12Label: "12. Do you need any additional support?",
    q12Optional: "Optional",
    q12Helper: "For example, scheduling, equipment or the pre-task.",
    q12Ph: "Additional notes for the organizing committee (optional)…",
    btnBack: "Back",
    btnContinue: "Registration details",
    btnContinueWorkshop: "Continue to Workshop",
    btnSubmit: "Submit Registration",
    btnSubmitting: "Submitting…",
    validationBanner: "Please review the highlighted fields below.",
    submitError: "Unable to submit your registration right now. Please try again.",
    errConsent: "Please confirm that you have read and agreed to the program terms.",
    errFullName: "Full name is required.",
    errEmailRequired: "Contact email is required.",
    errEmailFormat: "Please enter a valid email address.",
    errRole: "Please select your current role.",
    errRoleOther: "Please specify your role.",
    errAffiliation: "Please enter your university/organization and field.",
    errProgramTrack: "Please select which part of the program you want to join.",
    errWsProblemIdea: "Please share a problem or idea you want to explore.",
    errWsPriorExperience: "Please share your experience with Python, Colab, or AI.",
    errWsExpectedOutcome: "Please share what you hope to apply after the Workshop.",
    errWsScheduleFit: "Please select your schedule availability.",
    errWsReadiness: "Please select your laptop & Google account readiness.",
    successTag: "Response Received • Please Await Confirmation",
    successTitle: "Thank you for registering and sharing with the program!",
    successParagraph1:
      "The organizing committee has recorded your registration. Participation details, classroom information, and preparation instructions will be sent to the email you provided.",
    successParagraph2:
      "If you applied for the Workshop, you will receive an additional notification with selection results. Workshop seats are confirmed via email.",
    successMaterialsPrompt:
      "You can preview the program materials and pre-task instructions here:",
    successMaterialsCta: "Program Materials & Pre-task Guide",
    successFooterNote: "Please remember to check your email for updates!",
    successEmailSentNote:
      "An acknowledgment email is being sent to your inbox. Please wait for our official confirmation email.",
    successEmailFallbackNote:
      "Your registration has been saved to the organizing committee's Google Drive sheet. Please wait for our official confirmation email.",
    successTrackLabel: "Registered Track",
    successEmailLabel: "Notification Email",
    alreadyTag: "Already Recorded",
    alreadyTitle: "You have already submitted a registration from this browser",
    alreadyDesc:
      "Your submission has been recorded. Please check your inbox for updates and wait for the official confirmation email from the organizing committee.",
    btnRegisterAnother: "Submit another registration",
    btnReturnHome: "Return to BDC Hub",
    footerContactHeading: "Contact Us",
    footerOtherFormsLabel: "Other forms",
  },
};
