export type Lang = "vi" | "en";

export type RoleOptionId =
  | "undergrad"
  | "master"
  | "phd"
  | "lecturer"
  | "other";

export type ProgramTrackId = "seminar_only" | "seminar_and_workshop";

export type ScheduleFitId = "full" | "mostly" | "check_later";

export type ReadinessId = "ready" | "need_guidance" | "need_equipment";

export interface SeminarFormData {
  agreeInfoUse: boolean;
  fullName: string;
  email: string;
  role: RoleOptionId | "";
  roleOther: string;
  affiliation: string;
  seminarTopicQuestion: string;
  programTrack: ProgramTrackId | "";
  wsProblemIdea: string;
  wsPriorExperience: string;
  wsExpectedOutcome: string;
  wsScheduleFit: ScheduleFitId | "";
  wsReadiness: ReadinessId | "";
  wsSupportNote: string;
}

export type SeminarErrors = Partial<Record<keyof SeminarFormData, string>>;

export const MATERIALS_DRIVE_URL =
  "https://drive.google.com/drive/folders/12NW4XDrUZTk_dozdi2EpIZQ28JGrA0aX?usp=sharing";

export const INITIAL_FORM: SeminarFormData = {
  agreeInfoUse: false,
  fullName: "",
  email: "",
  role: "",
  roleOther: "",
  affiliation: "",
  seminarTopicQuestion: "",
  programTrack: "",
  wsProblemIdea: "",
  wsPriorExperience: "",
  wsExpectedOutcome: "",
  wsScheduleFit: "",
  wsReadiness: "",
  wsSupportNote: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ValidationMessages {
  errConsent: string;
  errFullName: string;
  errEmailRequired: string;
  errEmailFormat: string;
  errRole: string;
  errRoleOther: string;
  errAffiliation: string;
  errProgramTrack: string;
  errWsProblemIdea: string;
  errWsPriorExperience: string;
  errWsExpectedOutcome: string;
  errWsScheduleFit: string;
  errWsReadiness: string;
}

export function validateSeminarStep(
  step: number,
  form: SeminarFormData,
  messages: ValidationMessages,
): SeminarErrors {
  const errors: SeminarErrors = {};

  if (step === 1) {
    if (!form.agreeInfoUse) errors.agreeInfoUse = messages.errConsent;
    return errors;
  }

  if (step === 2) {
    if (!form.fullName.trim()) errors.fullName = messages.errFullName;
    const email = form.email.trim();
    if (!email) errors.email = messages.errEmailRequired;
    else if (!EMAIL_RE.test(email)) errors.email = messages.errEmailFormat;

    if (!form.role) errors.role = messages.errRole;
    else if (form.role === "other" && !form.roleOther.trim()) {
      errors.roleOther = messages.errRoleOther;
    }

    if (!form.affiliation.trim()) errors.affiliation = messages.errAffiliation;
    if (!form.programTrack) errors.programTrack = messages.errProgramTrack;
    return errors;
  }

  if (step === 3 && form.programTrack === "seminar_and_workshop") {
    if (!form.wsProblemIdea.trim()) errors.wsProblemIdea = messages.errWsProblemIdea;
    if (!form.wsPriorExperience.trim()) {
      errors.wsPriorExperience = messages.errWsPriorExperience;
    }
    if (!form.wsExpectedOutcome.trim()) {
      errors.wsExpectedOutcome = messages.errWsExpectedOutcome;
    }
    if (!form.wsScheduleFit) errors.wsScheduleFit = messages.errWsScheduleFit;
    if (!form.wsReadiness) errors.wsReadiness = messages.errWsReadiness;
  }

  return errors;
}
