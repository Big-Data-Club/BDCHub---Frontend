import { NextRequest, NextResponse } from 'next/server';
import { GOOGLE_SCRIPT_URL } from '@/constants';

const RECRUITMENT_FORM_ID = 'bdc-recruitment-2026-participant';
const SEMINAR_FORM_ID = 'green-ai-seminar-2026-registration';

async function postInternalConfirmation(path: string, payload: Record<string, string>) {
  const backendUrl = process.env.BACKEND_URL;
  const internalSecret = process.env.AI_SERVICE_SECRET;

  if (!backendUrl || !internalSecret) {
    console.warn('Confirmation email was not queued: required mail configuration is missing.');
    return false;
  }

  try {
    const response = await fetch(`${backendUrl}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Service-Secret': internalSecret,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8_000),
    });

    if (!response.ok) {
      console.error('Confirmation mail service rejected the request:', response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Unable to queue confirmation email:', error);
    return false;
  }
}

async function queueFormConfirmation(body: Record<string, unknown>) {
  const formId = typeof body.formId === 'string' ? body.formId : '';
  const answers = body.answers as Record<string, unknown> | undefined;

  if (formId === RECRUITMENT_FORM_ID) {
    const email = typeof answers?.email_confirmation === 'string' ? answers.email_confirmation.trim() : '';
    const fullName = typeof answers?.full_name === 'string' ? answers.full_name.trim() : '';
    const department = typeof answers?.department === 'string' ? answers.department.trim() : '';
    if (!email || !fullName) {
      console.warn('Recruitment confirmation was not queued: applicant fields are missing.');
      return false;
    }
    return postInternalConfirmation('/api/internal/recruitment/confirmation', { email, fullName, department });
  }

  if (formId === SEMINAR_FORM_ID) {
    const email = typeof answers?.email === 'string' ? answers.email.trim() : '';
    const fullName = typeof answers?.full_name === 'string' ? answers.full_name.trim() : '';
    const eventTitle = typeof body.formTitle === 'string' ? body.formTitle.trim() : 'Green AI Seminar & Workshop 2026';
    const sessions = typeof answers?.program_track === 'string' ? answers.program_track.trim() : '';
    const lang = typeof answers?.form_language === 'string' ? answers.form_language.trim() : 'vi';
    if (!email || !fullName) {
      console.warn('Seminar confirmation was not queued: registrant fields are missing.');
      return false;
    }
    return postInternalConfirmation('/api/internal/forms/seminar-confirmation', {
      email,
      fullName,
      eventTitle,
      sessions,
      lang,
    });
  }

  return false;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.formId || !body.answers) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Send to Google Sheets
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...body,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Google Script error:", {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });

      throw new Error(`Failed to submit to Google Sheets: ${response.status} ${response.statusText}`);
    }

    const text = await response.text();
    let data: any = {};
    try {
      data = JSON.parse(text);
    } catch {
      console.error("Google Script did not return JSON. Raw response preview:", text.slice(0, 300));
      throw new Error(
        "Google Apps Script trả về trang web thay vì dữ liệu JSON. Vui lòng kiểm tra lại cấu hình Deploy Web App (chọn quyền 'Anyone / Bất kỳ ai') hoặc đường link GOOGLE_SCRIPT_URL."
      );
    }

    const confirmationEmailQueued = await queueFormConfirmation(body);

    return NextResponse.json({
      success: true,
      message: 'Form submitted successfully',
      data,
      confirmationEmailQueued,
    });

  } catch (error) {
    console.error('Form submission error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Form submission API is running',
    timestamp: new Date().toISOString()
  });
}
