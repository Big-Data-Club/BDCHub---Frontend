const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { sourceLoader } = require("./helpers/load-source.cjs");

const originalFetch = global.fetch;
const originalEnv = { ...process.env };

afterEach(() => {
  global.fetch = originalFetch;
  process.env = { ...originalEnv };
});

test("green-ai-seminar-2026 validation covers consent, registration branching, and workshop details", () => {
  const load = sourceLoader();
  const { INITIAL_FORM, validateSeminarStep } = load(
    "src/app/(standalone)/green-ai-seminar-2026/types.ts",
  );
  const { SEMINAR_COPY } = load(
    "src/app/(standalone)/green-ai-seminar-2026/translations.ts",
  );

  assert.equal(SEMINAR_COPY.vi.q3Options.length, SEMINAR_COPY.en.q3Options.length);
  assert.equal(SEMINAR_COPY.vi.q6Options.length, SEMINAR_COPY.en.q6Options.length);
  assert.equal(SEMINAR_COPY.vi.q10Options.length, SEMINAR_COPY.en.q10Options.length);
  assert.equal(SEMINAR_COPY.vi.q11Options.length, SEMINAR_COPY.en.q11Options.length);

  // Step 1 requires consent
  const step1Err = validateSeminarStep(1, INITIAL_FORM, SEMINAR_COPY.vi);
  assert.ok(step1Err.agreeInfoUse);
  assert.deepEqual(
    validateSeminarStep(
      1,
      { ...INITIAL_FORM, agreeInfoUse: true },
      SEMINAR_COPY.vi,
    ),
    {},
  );

  // Step 2 validates email, roleOther when role === "other", and track selection
  const step2Err = validateSeminarStep(
    2,
    {
      ...INITIAL_FORM,
      agreeInfoUse: true,
      fullName: "Nguyen Van A",
      email: "bad-email",
      role: "other",
      roleOther: "",
      affiliation: "",
      programTrack: "",
    },
    SEMINAR_COPY.en,
  );
  assert.ok(step2Err.email);
  assert.ok(step2Err.roleOther);
  assert.ok(step2Err.affiliation);
  assert.ok(step2Err.programTrack);

  // Step 3 is skipped for seminar_only and enforced for seminar_and_workshop
  const seminarOnlyForm = {
    ...INITIAL_FORM,
    agreeInfoUse: true,
    fullName: "Nguyen Van A",
    email: "a@hcmut.edu.vn",
    role: "undergrad",
    affiliation: "HCMUT - CSE",
    programTrack: "seminar_only",
  };
  assert.deepEqual(validateSeminarStep(2, seminarOnlyForm, SEMINAR_COPY.vi), {});
  assert.deepEqual(validateSeminarStep(3, seminarOnlyForm, SEMINAR_COPY.vi), {});

  const workshopMissingErr = validateSeminarStep(
    3,
    { ...seminarOnlyForm, programTrack: "seminar_and_workshop" },
    SEMINAR_COPY.vi,
  );
  assert.ok(workshopMissingErr.wsProblemIdea);
  assert.ok(workshopMissingErr.wsPriorExperience);
  assert.ok(workshopMissingErr.wsExpectedOutcome);
  assert.ok(workshopMissingErr.wsScheduleFit);
  assert.ok(workshopMissingErr.wsReadiness);

  const workshopComplete = {
    ...seminarOnlyForm,
    programTrack: "seminar_and_workshop",
    wsProblemIdea: "Optimize LLM inference on edge device",
    wsPriorExperience: "Used Python and Colab for fine-tuning",
    wsExpectedOutcome: "Quantize and benchmark latency on Jetson",
    wsScheduleFit: "full",
    wsReadiness: "ready",
  };
  assert.deepEqual(
    validateSeminarStep(3, workshopComplete, SEMINAR_COPY.vi),
    {},
  );
});

test("green-ai-seminar-2026 is reserved in tenant routing", () => {
  const load = sourceLoader();
  const { parseTenantPath } = load("src/lib/tenant/paths.ts");
  assert.equal(parseTenantPath("/green-ai-seminar-2026"), null);
});

test("submit-form saves to Google Script and queues seminar confirmation email", async () => {
  process.env.BACKEND_URL = "http://auth-service:8080";
  process.env.AI_SERVICE_SECRET = "secret-xyz";

  const calls = [];
  global.fetch = async (url, init) => {
    calls.push({ url, init });
    if (String(url).includes("script.google")) {
      return new Response(JSON.stringify({ result: "success" }), { status: 200 });
    }
    return new Response(JSON.stringify({ message: "Seminar confirmation email queued" }), {
      status: 202,
    });
  };

  const load = sourceLoader({
    "@/constants": { GOOGLE_SCRIPT_URL: "https://script.google.test/exec" },
    "next/server": {
      NextResponse: {
        json: (body, init = {}) => ({ status: init.status || 200, body }),
      },
    },
  });

  const { POST } = load("src/app/api/submit-form/route.ts");
  const req = {
    json: async () => ({
      formId: "green-ai-seminar-2026-registration",
      formTitle: "Fundamentals of Green AI & Optimizing LLMs for Edge Devices",
      sheetName: "Green_AI_Seminar_2026",
      answers: {
        full_name: "Nguyen Van A",
        email: "a@hcmut.edu.vn",
        program_track: "Seminar & Workshop (22–25/12/2026)",
        form_language: "vi",
      },
    }),
  };

  const res = await POST(req);
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.confirmationEmailQueued, true);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, "https://script.google.test/exec");
  assert.equal(
    calls[1].url,
    "http://auth-service:8080/api/internal/forms/seminar-confirmation",
  );
  assert.equal(calls[1].init.headers["X-Internal-Service-Secret"], "secret-xyz");
});
