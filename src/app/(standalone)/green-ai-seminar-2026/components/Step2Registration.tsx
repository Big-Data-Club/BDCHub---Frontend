import React from "react";
import { SeminarCopy } from "../translations";
import {
  ProgramTrackId,
  RoleOptionId,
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

export interface Step2RegistrationProps {
  copy: SeminarCopy;
  form: SeminarFormData;
  errors: SeminarErrors;
  onFieldChange: <K extends keyof SeminarFormData>(
    field: K,
    value: SeminarFormData[K],
  ) => void;
}

export function Step2Registration({
  copy,
  form,
  errors,
  onFieldChange,
}: Step2RegistrationProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5 border-b border-emerald-900/10 dark:border-emerald-500/20 pb-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-[#14532d] dark:text-emerald-200">
          {copy.step2Heading}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {copy.step2Desc}
        </p>
      </div>

      {/* Q1: Full Name */}
      <div>
        <FieldLabel htmlFor="seminar-full-name" label={copy.q1Label} required />
        <input
          id="seminar-full-name"
          type="text"
          autoComplete="name"
          value={form.fullName}
          onChange={(e) => onFieldChange("fullName", e.target.value)}
          placeholder={copy.q1Ph}
          className={`${seminarInputCls} ${errors.fullName ? seminarErrorInputCls : ""}`}
        />
        <FieldError message={errors.fullName} />
      </div>

      {/* Q2: Email */}
      <div>
        <FieldLabel
          htmlFor="seminar-email"
          label={copy.q2Label}
          helper={copy.q2Helper}
          required
        />
        <input
          id="seminar-email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => onFieldChange("email", e.target.value)}
          placeholder={copy.q2Ph}
          className={`${seminarInputCls} ${errors.email ? seminarErrorInputCls : ""}`}
        />
        <FieldError message={errors.email} />
      </div>

      {/* Q3: Current Role */}
      <fieldset>
        <FieldLabel label={copy.q3Label} required />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {copy.q3Options.map((option) => (
            <OptionCard
              key={option.id}
              name="seminar-role"
              checked={form.role === option.id}
              label={option.label}
              onSelect={() => onFieldChange("role", option.id as RoleOptionId)}
            />
          ))}
        </div>
        {form.role === "other" && (
          <div className="mt-2.5">
            <input
              type="text"
              value={form.roleOther}
              onChange={(e) => onFieldChange("roleOther", e.target.value)}
              placeholder={copy.q3OtherPh}
              className={`${seminarInputCls} ${errors.roleOther ? seminarErrorInputCls : ""}`}
            />
            <FieldError message={errors.roleOther} />
          </div>
        )}
        <FieldError message={errors.role} />
      </fieldset>

      {/* Q4: Affiliation */}
      <div>
        <FieldLabel
          htmlFor="seminar-affiliation"
          label={copy.q4Label}
          helper={copy.q4Helper}
          required
        />
        <input
          id="seminar-affiliation"
          type="text"
          value={form.affiliation}
          onChange={(e) => onFieldChange("affiliation", e.target.value)}
          placeholder={copy.q4Ph}
          className={`${seminarInputCls} ${errors.affiliation ? seminarErrorInputCls : ""}`}
        />
        <FieldError message={errors.affiliation} />
      </div>

      {/* Q5: Seminar topics / questions (Optional) */}
      <div>
        <FieldLabel
          htmlFor="seminar-topic-question"
          label={copy.q5Label}
          optionalText={copy.q5Optional}
          helper={copy.q5Helper}
        />
        <textarea
          id="seminar-topic-question"
          rows={3}
          value={form.seminarTopicQuestion}
          onChange={(e) =>
            onFieldChange("seminarTopicQuestion", e.target.value)
          }
          placeholder={copy.q5Ph}
          className={`${seminarInputCls} min-h-[96px] resize-y`}
        />
      </div>

      {/* Q6: Program Track (Branching) */}
      <fieldset className="rounded-lg border border-[#2d7d4f]/30 dark:border-emerald-500/25 bg-[#f2faf4] dark:bg-[#07180f] p-4 sm:p-5">
        <FieldLabel label={copy.q6Label} required />
        <div className="space-y-2.5">
          {copy.q6Options.map((option) => (
            <OptionCard
              key={option.id}
              name="seminar-track"
              checked={form.programTrack === option.id}
              label={option.label}
              hint={option.hint}
              badge={option.actionBadge}
              onSelect={() =>
                onFieldChange("programTrack", option.id as ProgramTrackId)
              }
            />
          ))}
        </div>
        <FieldError message={errors.programTrack} />
      </fieldset>
    </div>
  );
}
