import { NextResponse } from 'next/server';

type ContactPayload = {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  package?: string;
  message?: string;
  timeline?: string;
};

function sanitizePhone(value?: string) {
  return (value || '')
    .replace(/[^\d+\-()\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20);
}

async function parseContactPayload(req: Request): Promise<ContactPayload> {
  const contentType = req.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    return (await req.json()) as ContactPayload;
  }

  const formData = await req.formData();

  return {
    name: String(formData.get('name') || ''),
    email: String(formData.get('email') || ''),
    phone: String(formData.get('phone') || ''),
    company: String(formData.get('company') || ''),
    package: String(formData.get('package') || ''),
    message: String(formData.get('message') || ''),
    timeline: String(formData.get('timeline') || ''),
  };
}

export async function POST(req: Request) {
  try {
    const payload = await parseContactPayload(req);
    const {
      name = '',
      email = '',
      phone = '',
      company = '',
      package: selectedPackage = '',
      message = '',
      timeline = '',
    } = payload;
    const sanitizedPhone = sanitizePhone(phone);

    if (!email || !message) {
      return NextResponse.json(
        { success: false, error: 'Email and message are required.' },
        { status: 400 }
      );
    }

    const res = await fetch(`${process.env.BLOG_API_URL || "https://sidebusiness-ai-agent.fatimaamir.com"}/api/v1/code-craft-space/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': process.env.SITE_API_KEY ?? '' },
      body: JSON.stringify({ name, email, phone: sanitizedPhone, company, package: selectedPackage, timeline, message }),
      cache: 'no-store',
    });

    if (!res.ok) {
      console.error('Contact API failed:', res.status);
      return NextResponse.json(
        { success: false, error: "Your message couldn't be sent. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { success: false, message: 'Unexpected server error while sending your message.' },
      { status: 500 }
    );
  }
}
