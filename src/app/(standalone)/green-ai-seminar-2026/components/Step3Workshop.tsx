import React from "react";
import { SeminarCopy } from "../translations";
import {
  ReadinessId,
  ScheduleFitId,
  SeminarErrors,
  SeminarFormData,
} from "../types";
import {
  FieldError,
  FieldLabel,
  OptionCard,
  seminarErrorInputCls,
  seminarInputCls,
} from "./FormPrimitives";

export interface Step3WorkshopProps {
  copy: SeminarCopy;
  form: SeminarFormData;
  errors: SeminarErrors;
  onFieldChange: <K extends keyof SeminarFormData>(
    field: K,
    value: SeminarFormData[K],
  ) => void;
}

export function Step3Workshop({
  copy,
  form,
  errors,
  onFieldChange,
}: Step3WorkshopProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{copy.step3Heading}</h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{copy.step3Desc1}</p>
        <p className="text-sm text-slate-600 dark:text-slate-300">{copy.step3Desc2}</p>
      </div>

      {/* Q7 */}
      <div>
        <FieldLabel
          htmlFor="ws-problem-idea"
          label={copy.q7Label}
          helper={copy.q7Helper}
          required
        />
        <textarea
          id="ws-problem-idea"
          rows={4}
          value={form.wsProblemIdea}
          onChange={(e) => onFieldChange("wsProblemIdea", e.target.value)}
          placeholder={copy.q7Ph}
          className={`${seminarInputCls} min-h-[112px] resize-y ${errors.wsProblemIdea ? seminarErrorInputCls : ""}`}
        />
        <FieldError message={errors.wsProblemIdea} />
      </div>

      {/* Q8 */}
      <div>
        <FieldLabel
          htmlFor="ws-prior-exp"
          label={copy.q8Label}
          helper={copy.q8Helper}
          required
        />
        <textarea
          id="ws-prior-exp"
          rows={4}
          value={form.wsPriorExperience}
          onChange={(e) => onFieldChange("wsPriorExperience", e.target.value)}
          placeholder={copy.q8Ph}
          className={`${seminarInputCls} min-h-[112px] resize-y ${errors.wsPriorExperience ? seminarErrorInputCls : ""}`}
        />
        <FieldError message={errors.wsPriorExperience} />
      </div>

      {/* Q9 */}
      <div>
        <FieldLabel
          htmlFor="ws-expected-outcome"
          label={copy.q9Label}
          helper={copy.q9Helper}
          required
        />
        <textarea
          id="ws-expected-outcome"
          rows={4}
          value={form.wsExpectedOutcome}
          onChange={(e) => onFieldChange("wsExpectedOutcome", e.target.value)}
          placeholder={copy.q9Ph}
          className={`${seminarInputCls} min-h-[112px] resize-y ${errors.wsExpectedOutcome ? seminarErrorInputCls : ""}`}
        />
        <FieldError message={errors.wsExpectedOutcome} />
      </div>

      {/* Q10 */}
      <fieldset>
        <FieldLabel label={copy.q10Label} helper={copy.q10Helper} required />
        <div className="space-y-2.5">
          {copy.q10Options.map((option) => (
            <OptionCard
              key={option.id}
              name="ws-schedule-fit"
              checked={form.wsScheduleFit === option.id}
              label={option.label}
              onSelect={() =>
                onFieldChange("wsScheduleFit", option.id as ScheduleFitId)
              }
            />
          ))}
        </div>
        <FieldError message={errors.wsScheduleFit} />
      </fieldset>

      {/* Q11 */}
      <fieldset>
        <FieldLabel label={copy.q11Label} required />
        <div className="space-y-2.5">
          {copy.q11Options.map((option) => (
            <OptionCard
              key={option.id}
              name="ws-readiness"
              checked={form.wsReadiness === option.id}
              label={option.label}
              onSelect={() =>
                onFieldChange("wsReadiness", option.id as ReadinessId)
              }
            />
          ))}
        </div>
        <FieldError message={errors.wsReadiness} />
      </fieldset>

      {/* Q12 */}
      <div>
        <FieldLabel
          htmlFor="ws-support-note"
          label={copy.q12Label}
          optionalText={copy.q12Optional}
          helper={copy.q12Helper}
        />
        <textarea
          id="ws-support-note"
          rows={3}
          value={form.wsSupportNote}
          onChange={(e) => onFieldChange("wsSupportNote", e.target.value)}
          placeholder={copy.q12Ph}
          className={`${seminarInputCls} min-h-[96px] resize-y`}
        />
      </div>
    </div>
  );
}
