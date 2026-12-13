import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { email, fullName, role, faculty } = await request.json();
    if (!email || !fullName || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.EMAIL_FROM || 'ABUSRC Sports Hub <noreply@abusrcsports.com.ng>';
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const loginUrl = `${siteUrl}/auth/login`;
    const roleLabel = role === 'faculty_dos' ? 'Faculty DOS' : 'Faculty Ambassador';

    if (!resendKey || resendKey === 're_your_resend_api_key') {
      // Graceful no-op when email provider key is not configured yet
      return NextResponse.json({
        sent: false,
        queued: true,
        message: `Approval notification prepared for ${email} (${roleLabel})`,
      });
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [email],
        subject: `Your ABUSRC Sports Hub ${roleLabel} Account is Verified`,
        html: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 12px;">
            <h2 style="color: #006837; margin-top: 0;">Account Verified — ABUSRC Sports Hub</h2>
            <p>Hello <strong>${fullName}</strong>,</p>
            <p>Your request for the <strong>${roleLabel}</strong> role${faculty ? ` (Faculty of ${faculty})` : ''} has been approved by the Super Admin (Directorate of Sports).</p>
            <p>You can now log in to access your dedicated Faculty Portal to register teams, build squads, and file official reports.</p>
            <p style="margin: 24px 0;">
              <a href="${loginUrl}" style="background-color: #006837; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
                Log In to Faculty Portal
              </a>
            </p>
            <p style="font-size: 12px; color: #64748B;">One Campus. Every Sport. Verified. • ABUSRC Directorate of Sports</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return NextResponse.json({ sent: false, error: errBody }, { status: 502 });
    }

    return NextResponse.json({ sent: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
