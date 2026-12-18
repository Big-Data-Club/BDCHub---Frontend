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
    posterTitle: "SEMINAR & WORKSHOP",
    posterSubtitle: "Fundamentals of Green AI & Optimizing LLMs for Edge Devices",
    posterVenue: "HCMUT CAMPUS 1",
    posterDate: "22–25/12/2026",
    posterSpeakerName: "GS. Hà Hoài Phương",
    posterSpeakerOrg: "Đại học Bắc Cực Na Uy (UiT)",
    freeRegistration: "Tham dự miễn phí",
    stepsTwo: ["1. Thông tin chương trình", "2. Thông tin đăng ký"],
    stepsThree: [
      "1. Thông tin chương trình",
      "2. Thông tin đăng ký",
      "3. Chia sẻ Workshop",
    ],
    draftRestored: "Đã khôi phục nội dung bạn đang điền dở trước đó.",
    step1Heading:
      "Đăng ký tham gia: Fundamentals of Green AI & Optimizing LLMs for Edge Devices",
    step1Lead:
      "Chương trình do GS. Hà Hoài Phương — Đại học Bắc Cực Na Uy (UiT) trực tiếp giảng dạy tại HCMUT, dành cho các bạn quan tâm đến việc làm cho mô hình AI nhỏ gọn hơn, chạy hiệu quả hơn và tiết kiệm năng lượng hơn.",
    programHeading: "Nội dung và lịch học",
    schedule: [
      {
        date: "22–23/12/2026",
        time: "08:30 – 11:50",
        title: "Seminar",
        detail:
          "Tìm hiểu cách đo tốc độ, năng lượng của mô hình AI; các kỹ thuật tối ưu như quantization, pruning, distillation và những bài toán nghiên cứu còn mở.",
      },
      {
        date: "24/12/2026",
        time: "08:30 – 11:45",
        title: "Workshop",
        detail:
          "Thực hành theo cặp trên Google Colab, nén mô hình ngôn ngữ lớn, kiểm tra chất lượng và gửi mô hình đo kiểm trên bo mạch Jetson Orin NX của UiT thông qua dịch vụ đo từ xa.",
      },
      {
        date: "25/12/2026",
        time: "09:00 – 10:00",
        title: "Chia sẻ kết quả Workshop",
        detail: "Các cặp trình bày và trao đổi về kết quả thực hành.",
      },
    ],
    pairingNote:
      "Các bạn tham gia Workshop sẽ được ghép cặp trong buổi Seminar ngày 22/12 và cần dành khoảng 1 giờ vào mỗi chiều 22 và 23/12 để làm bài chuẩn bị.",
    benefitHeading: "Điểm nhấn chương trình",
    benefits: [
      "Kiến thức nền tảng về Green AI & tối ưu hóa LLM",
      "Thực hành trực tiếp trên Google Colab",
      "Đo kiểm thực tế trên Jetson Orin NX (UiT)",
    ],
    workshopPolicyHeading: "Về đăng ký Workshop",
    workshopPolicyDesc:
      "Workshop có tối đa 30 người tham gia để bảo đảm tài nguyên thực hành và hỗ trợ trong buổi học. Ban tổ chức sẽ dựa trên phần chia sẻ của bạn về nhu cầu học tập, kinh nghiệm thực hành và khả năng tham gia để xét đăng ký. Kết quả và thông tin xác nhận tham gia sẽ được gửi qua email.",
    prepareHeading: "Bạn cần chuẩn bị gì?",
    prepareItems: [
      "Mang theo laptop cá nhân.",
      "Có tài khoản Google nếu đăng ký Workshop.",
      "Đọc tài liệu và làm phần chuẩn bị trước buổi học (pre-task) theo hướng dẫn.",
      "Slide và phiếu bài tập sử dụng tiếng Anh.",
    ],
    dataUsageHeading: "Thông tin của bạn được sử dụng như thế nào?",
    dataUsageDesc:
      "HPC Lab và Big Data Club sử dụng thông tin đăng ký để tổ chức lớp, xét đăng ký Workshop và gửi thông báo. Những chia sẻ về kinh nghiệm và nhu cầu học tập giúp giảng viên chuẩn bị nội dung phù hợp với người tham dự.",
    consentHeading: "Xác nhận",
    consentLabel:
      "Mình đã đọc thông tin chương trình và đồng ý để ban tổ chức sử dụng câu trả lời cho các mục đích trên.",
    step2Heading: "Thông tin đăng ký",
    step2Desc:
      "Vui lòng điền chính xác thông tin để Ban Tổ Chức thuận tiện liên hệ và gửi xác nhận tham gia.",
    q1Label: "1. Họ và tên của bạn",
    q1Ph: "Nguyễn Văn A",
    q2Label: "2. Email liên hệ",
    q2Helper:
      "Bạn nhớ kiểm tra lại địa chỉ email nhé, vì thông tin tham gia và kết quả đăng ký Workshop sẽ được gửi đến đây.",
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
    q4Label: "4. Bạn đang học tập hoặc làm việc tại đâu?",
    q4Helper:
      "Bạn ghi tên trường/đơn vị và khoa, ngành hoặc lĩnh vực đang theo học, làm việc nhé.",
    q4Ph: "VD: ĐH Bách Khoa TP.HCM — Khoa Khoa học & Kỹ thuật Máy tính",
    q5Label:
      "5. Có chủ đề hoặc câu hỏi nào bạn muốn giảng viên dành thêm thời gian trao đổi trong hai buổi Seminar không?",
    q5Optional: "Không bắt buộc",
    q5Helper:
      "Bạn có thể chia sẻ một điều đang tò mò, một vấn đề từng gặp hoặc một nội dung muốn hiểu rõ hơn.",
    q5Ph: "Chia sẻ chủ đề hoặc câu hỏi bạn quan tâm…",
    q6Label: "6. Bạn muốn đăng ký tham gia phần nào của chương trình?",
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
    step3Heading: "Chia sẻ thêm cho Workshop",
    step3Subheading: "Để buổi thực hành phù hợp hơn với bạn",
    step3Desc1:
      "Bạn dành thêm vài phút chia sẻ về điều mình muốn thử và kinh nghiệm đã có nhé. Phần này giúp ban tổ chức xét đăng ký, ghép cặp và chuẩn bị hỗ trợ cho buổi thực hành.",
    step3Desc2:
      "Mỗi câu viết khoảng 3–5 câu là đủ. Bạn cứ kể từ trải nghiệm của mình; nếu chưa có dự án cụ thể, một ý tưởng muốn thử cũng rất hữu ích.",
    q7Label:
      "7. Bạn đang có bài toán hoặc ý tưởng nào khiến bạn muốn tìm hiểu cách tối ưu mô hình AI?",
    q7Helper:
      "Có thể là đồ án, nghiên cứu, công việc hoặc một ứng dụng bạn muốn thử. Bạn muốn dùng mô hình để làm gì, chạy trên thiết bị nào và đang gặp hoặc dự đoán sẽ gặp khó khăn gì?",
    q7Ph: "Mô tả bài toán, thiết bị mục tiêu hoặc khó khăn bạn đang quan tâm…",
    q8Label:
      "8. Bạn đã thử làm gì với Python, Google Colab hoặc các mô hình AI? Có bước nào bạn từng bị vướng không?",
    q8Helper:
      "Bạn có thể kể về một bài tập, một lần chạy thử mô hình hoặc một dự án nhỏ. Nếu mới bắt đầu, hãy chia sẻ phần bạn đã học và phần còn cần được hướng dẫn.",
    q8Ph: "Chia sẻ kinh nghiệm với Python, Colab hoặc mô hình AI của bạn…",
    q9Label: "9. Sau Workshop, bạn muốn tự làm được điều gì và sẽ áp dụng vào đâu?",
    q9Helper:
      "Chẳng hạn, làm mô hình nhẹ hơn để chạy trên thiết bị đang có, đo tốc độ và năng lượng, hoặc tăng tốc mà vẫn giữ chất lượng đầu ra. Bạn hãy chọn điều mình quan tâm nhất và chia sẻ vì sao điều đó hữu ích với mình.",
    q9Ph: "Điều bạn kỳ vọng tự làm được sau Workshop và hướng áp dụng…",
    q10Label:
      "10. Bạn có thể sắp xếp tham gia đầy đủ các hoạt động dành cho nhóm Workshop không?",
    q10Helper:
      "Các hoạt động gồm Seminar sáng 22 và 23/12, bài chuẩn bị khoảng 1 giờ vào mỗi chiều, Workshop sáng 24/12 và chia sẻ kết quả từ 09:00–10:00 ngày 25/12.",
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
    q11Label:
      "11. Về laptop, tài khoản Google và phần chuẩn bị trước buổi học, bạn đang ở tình trạng nào?",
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
    q12Label:
      "12. Có điều gì bạn muốn ban tổ chức biết để hỗ trợ mình tốt hơn không?",
    q12Optional: "Không bắt buộc",
    q12Helper:
      "Nếu có thời điểm bị trùng lịch, khó khăn khi chuẩn bị hoặc nhu cầu hỗ trợ cụ thể, bạn chia sẻ thêm ở đây nhé.",
    q12Ph: "Ghi chú thêm cho Ban Tổ Chức (nếu có)…",
    btnBack: "Quay lại",
    btnContinue: "Tiếp tục",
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
    posterTitle: "SEMINAR & WORKSHOP",
    posterSubtitle: "Fundamentals of Green AI & Optimizing LLMs for Edge Devices",
    posterVenue: "HCMUT CAMPUS 1",
    posterDate: "22–25 DECEMBER, 2026",
    posterSpeakerName: "Prof. Ha Hoai Phuong",
    posterSpeakerOrg: "UiT The Arctic University of Norway",
    freeRegistration: "Free Registration",
    stepsTwo: ["1. Program Overview", "2. Registration Details"],
    stepsThree: [
      "1. Program Overview",
      "2. Registration Details",
      "3. Workshop Sharing",
    ],
    draftRestored: "Your previous draft progress has been restored.",
    step1Heading:
      "Register: Fundamentals of Green AI & Optimizing LLMs for Edge Devices",
    step1Lead:
      "Taught in person at HCMUT by Prof. Ha Hoai Phuong — UiT The Arctic University of Norway, for learners interested in making AI models smaller, faster, and more energy-efficient.",
    programHeading: "Program & Schedule",
    schedule: [
      {
        date: "22–23 Dec 2026",
        time: "08:30 – 11:50",
        title: "Seminar",
        detail:
          "Learn how to measure AI model speed and energy consumption, optimization techniques such as quantization, pruning, and distillation, and open research problems.",
      },
      {
        date: "24 Dec 2026",
        time: "08:30 – 11:45",
        title: "Workshop",
        detail:
          "Pair hands-on practice on Google Colab: compress a large language model, evaluate output quality, and submit your model for remote benchmarking on UiT's Jetson Orin NX board.",
      },
      {
        date: "25 Dec 2026",
        time: "09:00 – 10:00",
        title: "Workshop Results Sharing",
        detail: "Participant pairs present and discuss their hands-on results.",
      },
    ],
    pairingNote:
      "Workshop participants will be paired during the 22 Dec Seminar and should reserve about 1 hour on the afternoons of 22 and 23 Dec for pre-task preparation.",
    benefitHeading: "Key Benefits",
    benefits: [
      "Green AI & LLM optimization skills",
      "Hands-on practice with Google Colab",
      "Real benchmarks on Jetson Orin NX (UiT)",
    ],
    workshopPolicyHeading: "About Workshop Registration",
    workshopPolicyDesc:
      "The Workshop is capped at 30 participants to ensure computing resources and hands-on support. The organizing committee will review your learning goals, practical experience, and availability to confirm seats. Selection results and confirmation details will be sent via email.",
    prepareHeading: "What Should You Prepare?",
    prepareItems: [
      "Bring your personal laptop.",
      "Have a Google account if applying for the Workshop.",
      "Read the materials and complete the pre-task as instructed.",
      "Slides and worksheets are in English.",
    ],
    dataUsageHeading: "How Is Your Information Used?",
    dataUsageDesc:
      "HPC Lab and Big Data Club use registration data to organize sessions, review Workshop applications, and send updates. Your background and learning goals help the instructor tailor the content to attendees.",
    consentHeading: "Confirmation",
    consentLabel:
      "I have read the program information and agree to allow the organizing committee to use my responses for the purposes described above.",
    step2Heading: "Registration Information",
    step2Desc:
      "Please enter accurate contact details so the organizing committee can reach out and send your confirmation.",
    q1Label: "1. Your Full Name",
    q1Ph: "Nguyen Van A",
    q2Label: "2. Contact Email",
    q2Helper:
      "Please double-check your email address, as attendance details and Workshop selection results will be sent here.",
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
    q5Label:
      "5. Are there any topics or questions you would like the instructor to address during the two Seminar days?",
    q5Optional: "Optional",
    q5Helper:
      "Feel free to share something you are curious about, a problem you encountered, or a concept you want clarified.",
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
    step3Heading: "Workshop Application Details",
    step3Subheading: "Helping us tailor the hands-on session for you",
    step3Desc1:
      "Please take a few minutes to share what you want to try and your current experience. This helps the committee review applications, form pairs, and prepare support.",
    step3Desc2:
      "Around 3–5 sentences per question is plenty. Write from your own experience; if you do not have a concrete project yet, an idea you want to explore is also helpful.",
    q7Label:
      "7. What problem or idea makes you interested in learning how to optimize AI models?",
    q7Helper:
      "This could be a thesis, research project, work task, or an application you want to try. What do you want the model to do, which device would it run on, and what challenges do you face or anticipate?",
    q7Ph: "Describe the problem, target device, or challenges you expect…",
    q8Label:
      "8. What have you tried with Python, Google Colab, or AI models? Have you run into any roadblocks?",
    q8Helper:
      "You can mention a coursework exercise, a model test run, or a small project. If you are just starting out, share what you have learned and where you need guidance.",
    q8Ph: "Share your experience with Python, Colab, or AI models…",
    q9Label:
      "9. After the Workshop, what do you hope to build or do independently, and where will you apply it?",
    q9Helper:
      "For example, shrinking a model to fit an existing device, measuring speed and energy, or speeding up inference while preserving quality. Pick what matters most to you and explain why.",
    q9Ph: "What you aim to accomplish independently and how you will apply it…",
    q10Label:
      "10. Can you arrange your schedule to join all activities for the Workshop group?",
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
    q11Label:
      "11. What is your readiness regarding a laptop, Google account, and pre-task preparation?",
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
    q12Label:
      "12. Is there anything else you would like the organizing committee to know so we can support you better?",
    q12Optional: "Optional",
    q12Helper:
      "If you have schedule overlaps, preparation difficulties, or specific support needs, please share them here.",
    q12Ph: "Additional notes for the organizing committee (optional)…",
    btnBack: "Back",
    btnContinue: "Continue",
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
