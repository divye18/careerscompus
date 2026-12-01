import { checkEnquiry } from '@/content/enquiry';

/**
 * Receives the enquiry form and emails it to the team. Sending is switched on by three server-side environment
 * variables, so no address or key is ever in the code or the browser:
 *   RESEND_API_KEY      an API key from resend.com
 *   ENQUIRY_TO_EMAIL    where enquiries are delivered
 *   ENQUIRY_FROM_EMAIL  optional sender; defaults to Resend's test sender, which can only deliver to the account's own address
 * Without them the route answers 503 "not-configured", and the form says so instead of pretending it sent.
 * Personal details are never logged.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, reason: 'invalid' }, { status: 400 });
  }

  // Filled only by bots (the field is hidden from people): accept quietly and drop it.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return Response.json({ ok: true });
  }

  const { value, errors } = checkEnquiry(body);
  if (Object.keys(errors).length > 0) {
    return Response.json({ ok: false, reason: 'invalid', errors }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  if (!key || !to) {
    return Response.json({ ok: false, reason: 'not-configured' }, { status: 503 });
  }

  const lines = [
    `Name: ${value.name}`,
    `Email: ${value.email}`,
    `Phone: ${value.phone}`,
    `State: ${value.state || '-'}`,
    `Topic: ${value.topic || '-'}`,
    `Course or university: ${value.about || '-'}`,
    `Qualification: ${value.qualification || '-'}`,
    '',
    value.message,
  ];

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.ENQUIRY_FROM_EMAIL || 'CareersCompus <onboarding@resend.dev>',
        to: [to],
        reply_to: value.email,
        subject: `New enquiry from ${value.name}${value.topic ? ` (${value.topic})` : ''}`,
        text: lines.join('\n'),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return Response.json({ ok: false, reason: 'send-failed' }, { status: 502 });
  } catch {
    return Response.json({ ok: false, reason: 'send-failed' }, { status: 502 });
  }
  return Response.json({ ok: true });
}
