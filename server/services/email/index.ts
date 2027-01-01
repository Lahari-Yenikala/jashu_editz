import { env } from '../../config/env.js';

export interface EmailSendResult {
  sent: boolean;
  provider: 'resend' | 'none';
  error?: string;
}

export async function sendVerificationEmail(
  toEmail: string,
  fullName: string,
  verificationUrl: string
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY || env.resendApiKey;
  if (!apiKey) {
    return {
      sent: false,
      provider: 'none',
      error: 'Email service is not configured (RESEND_API_KEY missing).',
    };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.emailFrom,
        to: [toEmail],
        subject: 'Verify your jashu__editz account',
        html: `
          <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #090909; color: #ffffff; padding: 32px; border-radius: 16px; border: 1px solid #064E3B;">
            <h1 style="margin: 0 0 8px; font-size: 22px; color: #ffffff;">jashu__editz</h1>
            <p style="margin: 0 0 20px; font-size: 12px; letter-spacing: 2px; color: #A1A1AA; text-transform: uppercase;">Create. Edit. Express.</p>
            <p style="font-size: 15px; color: #E5E7EB; line-height: 1.6;">Hello ${fullName},</p>
            <p style="font-size: 15px; color: #E5E7EB; line-height: 1.6;">
              Please verify your email address to activate your jashu__editz customer account and access your private editing dashboard.
            </p>
            <div style="margin: 28px 0;">
              <a href="${verificationUrl}" style="display: inline-block; background: #064E3B; color: #FFFFFF; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: 600; font-size: 14px;">
                Verify Email Address
              </a>
            </div>
            <p style="font-size: 12px; color: #A1A1AA;">This link expires in 24 hours and can only be used once. If you did not create an account, you can safely ignore this email.</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return { sent: false, provider: 'resend', error: `Email API error: ${text}` };
    }

    return { sent: true, provider: 'resend' };
  } catch (err: any) {
    return { sent: false, provider: 'resend', error: err.message || 'Failed to send email' };
  }
}
