import nodemailer from 'nodemailer';
import { createAdminClient } from '@/lib/supabase/server';

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface EmailSendResult {
  delivered: boolean;
  provider?: 'resend' | 'smtp';
  error?: string;
}

function assertServerOnly() {
  if (typeof window !== 'undefined') {
    throw new Error('lib/email/mailer.ts must only execute on the server.');
  }
}

function getEmailConfig() {
  const from = process.env.EMAIL_FROM || 'Hide and Wear <no-reply@hideandwear.com>';
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || '';
  const resendKey = process.env.RESEND_API_KEY || '';
  const smtpHost = process.env.SMTP_HOST || '';
  const smtpPort = Number(process.env.SMTP_PORT || '587');
  const smtpSecure = process.env.SMTP_SECURE === 'true';
  const smtpUser = process.env.SMTP_USER || '';
  const smtpPass = process.env.SMTP_PASS || '';

  return {
    from,
    adminEmail,
    resendKey,
    smtpHost,
    smtpPort,
    smtpSecure,
    smtpUser,
    smtpPass,
  };
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  attachments,
}: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  attachments?: EmailAttachment[];
}): Promise<EmailSendResult> {
  assertServerOnly();
  const cfg = getEmailConfig();
  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (recipients.length === 0) {
    return { delivered: false, error: 'No recipient email configured.' };
  }

  // Option A: Resend HTTP API
  if (cfg.resendKey) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: cfg.from,
          to: recipients,
          subject,
          html,
          text,
          attachments: attachments?.map((att) => ({
            filename: att.filename,
            content: att.content.toString('base64'),
          })),
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        return {
          delivered: false,
          provider: 'resend',
          error: `Resend API ${response.status}: ${errBody}`,
        };
      }
      return { delivered: true, provider: 'resend' };
    } catch (err) {
      return {
        delivered: false,
        provider: 'resend',
        error: err instanceof Error ? err.message : 'Resend delivery failed',
      };
    }
  }

  // Option B: Nodemailer SMTP
  if (cfg.smtpHost && cfg.smtpUser && cfg.smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: cfg.smtpHost,
        port: cfg.smtpPort,
        secure: cfg.smtpSecure,
        auth: {
          user: cfg.smtpUser,
          pass: cfg.smtpPass,
        },
      });

      await transporter.sendMail({
        from: cfg.from,
        to: recipients.join(', '),
        subject,
        text,
        html,
        attachments: attachments?.map((att) => ({
          filename: att.filename,
          content: att.content,
          contentType: att.contentType,
        })),
      });

      return { delivered: true, provider: 'smtp' };
    } catch (err) {
      return {
        delivered: false,
        provider: 'smtp',
        error: err instanceof Error ? err.message : 'SMTP delivery failed',
      };
    }
  }

  return {
    delivered: false,
    error: 'Email service not configured (set RESEND_API_KEY or SMTP_* env vars).',
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function notifyNewInquiry(inquiry: {
  id: string;
  name: string;
  company: string;
  business_email: string;
  country: string;
  inquiry_type: string;
  product_name?: string | null;
  estimated_quantity?: number | null;
}) {
  const cfg = getEmailConfig();
  const tasks: Promise<EmailSendResult>[] = [];

  if (cfg.adminEmail) {
    tasks.push(
      sendEmail({
        to: cfg.adminEmail,
        subject: `[B2B Inquiry] ${inquiry.company} — ${inquiry.inquiry_type}`,
        text: `New B2B inquiry from ${inquiry.name} (${inquiry.company}, ${inquiry.country}). Email: ${inquiry.business_email}. Product: ${inquiry.product_name || 'N/A'}. Qty: ${inquiry.estimated_quantity ?? 'N/A'}. ID: ${inquiry.id}`,
        html: `<h2>New B2B Inquiry</h2>
          <p><strong>Contact:</strong> ${escapeHtml(inquiry.name)} (${escapeHtml(inquiry.company)})</p>
          <p><strong>Email:</strong> ${escapeHtml(inquiry.business_email)}</p>
          <p><strong>Country:</strong> ${escapeHtml(inquiry.country)}</p>
          <p><strong>Type:</strong> ${escapeHtml(inquiry.inquiry_type)}</p>
          <p><strong>Product:</strong> ${escapeHtml(inquiry.product_name || 'General / Custom')}</p>
          <p><strong>Est. Quantity:</strong> ${inquiry.estimated_quantity ?? 'Not specified'}</p>`,
      })
    );
  }

  tasks.push(
    sendEmail({
      to: inquiry.business_email,
      subject: 'We received your B2B Inquiry — Hide and Wear',
      text: `Dear ${inquiry.name}, thank you for contacting Hide and Wear on behalf of ${inquiry.company}. Our B2B team has received your inquiry (Ref: ${inquiry.id.slice(0, 8).toUpperCase()}) and will respond shortly.`,
      html: `<p>Dear ${escapeHtml(inquiry.name)},</p>
        <p>Thank you for contacting <strong>Hide and Wear</strong> on behalf of <strong>${escapeHtml(inquiry.company)}</strong>.</p>
        <p>Our trade team has received your inquiry (Ref: <code>${inquiry.id.slice(0, 8).toUpperCase()}</code>) and will get back to you shortly.</p>`,
    })
  );

  await Promise.allSettled(tasks);
}

export async function notifyNewRfq(rfq: {
  id: string;
  buyer_name: string;
  company: string;
  email: string;
  destination_country: string;
  material: string;
  quantity: number;
}) {
  const cfg = getEmailConfig();
  const tasks: Promise<EmailSendResult>[] = [];

  if (cfg.adminEmail) {
    tasks.push(
      sendEmail({
        to: cfg.adminEmail,
        subject: `[New RFQ] ${rfq.company} — Qty ${rfq.quantity}`,
        text: `New RFQ from ${rfq.buyer_name} (${rfq.company}, ${rfq.destination_country}). Material: ${rfq.material}. Quantity: ${rfq.quantity}. ID: ${rfq.id}`,
        html: `<h2>New Request for Quotation</h2>
          <p><strong>Buyer:</strong> ${escapeHtml(rfq.buyer_name)} (${escapeHtml(rfq.company)})</p>
          <p><strong>Email:</strong> ${escapeHtml(rfq.email)}</p>
          <p><strong>Destination:</strong> ${escapeHtml(rfq.destination_country)}</p>
          <p><strong>Material:</strong> ${escapeHtml(rfq.material)}</p>
          <p><strong>Quantity:</strong> ${rfq.quantity}</p>`,
      })
    );
  }

  tasks.push(
    sendEmail({
      to: rfq.email,
      subject: 'RFQ Received — Hide and Wear',
      text: `Dear ${rfq.buyer_name}, we have received your Request for Quotation (Ref: ${rfq.id.slice(0, 8).toUpperCase()}). Our team will review your specifications and send a tailored quotation.`,
      html: `<p>Dear ${escapeHtml(rfq.buyer_name)},</p>
        <p>We have received your Request for Quotation (Ref: <code>${rfq.id.slice(0, 8).toUpperCase()}</code>) for ${rfq.quantity} units.</p>
        <p>Our production and costing team will review your specifications and prepare your quotation.</p>`,
    })
  );

  await Promise.allSettled(tasks);
}

export async function notifyNewContactMessage(msg: {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const cfg = getEmailConfig();
  const tasks: Promise<EmailSendResult>[] = [];

  if (cfg.adminEmail) {
    tasks.push(
      sendEmail({
        to: cfg.adminEmail,
        subject: `[Contact] ${msg.subject}`,
        text: `From: ${msg.name} <${msg.email}>\n\n${msg.message}`,
        html: `<h2>New Contact Message</h2>
          <p><strong>From:</strong> ${escapeHtml(msg.name)} (${escapeHtml(msg.email)})</p>
          <p><strong>Subject:</strong> ${escapeHtml(msg.subject)}</p>
          <p>${escapeHtml(msg.message).replace(/\n/g, '<br/>')}</p>`,
      })
    );
  }

  tasks.push(
    sendEmail({
      to: msg.email,
      subject: 'Message Received — Hide and Wear',
      text: `Hi ${msg.name}, thank you for reaching out to Hide and Wear. We received your message regarding "${msg.subject}" and will reply soon.`,
      html: `<p>Hi ${escapeHtml(msg.name)},</p>
        <p>Thank you for reaching out to <strong>Hide and Wear</strong>. We received your message regarding <em>${escapeHtml(msg.subject)}</em> and will reply shortly.</p>`,
    })
  );

  await Promise.allSettled(tasks);
}

export async function notifyOrderPlaced({
  orderId,
  userId,
  shippingName,
  shippingCity,
  total,
}: {
  orderId: string;
  userId: string;
  shippingName: string;
  shippingCity: string;
  total?: number;
}) {
  const cfg = getEmailConfig();
  const tasks: Promise<EmailSendResult>[] = [];
  const shortRef = orderId.slice(0, 8).toUpperCase();

  if (cfg.adminEmail) {
    tasks.push(
      sendEmail({
        to: cfg.adminEmail,
        subject: `[New Order #${shortRef}] ${shippingName} (${shippingCity})`,
        text: `New COD order #${shortRef} placed by ${shippingName} (${shippingCity}).`,
        html: `<h2>New Order Placed</h2>
          <p><strong>Order:</strong> #${shortRef}</p>
          <p><strong>Customer:</strong> ${escapeHtml(shippingName)}</p>
          <p><strong>City:</strong> ${escapeHtml(shippingCity)}</p>
          ${total !== undefined ? `<p><strong>Total:</strong> PKR ${total}</p>` : ''}`,
      })
    );
  }

  try {
    const adminClient = createAdminClient();
    const { data: userRes } = await adminClient.auth.admin.getUserById(userId);
    const email = userRes?.user?.email;
    if (email) {
      tasks.push(
        sendEmail({
          to: email,
          subject: `Order Confirmed #${shortRef} — Hide and Wear`,
          text: `Hi ${shippingName}, your Cash on Delivery order #${shortRef} has been received and is pending confirmation.`,
          html: `<p>Hi ${escapeHtml(shippingName)},</p>
            <p>Thank you for shopping with <strong>Hide and Wear</strong>! Your Cash on Delivery order <strong>#${shortRef}</strong> has been received.</p>`,
        })
      );
    }
  } catch {
    // Gracefully skip customer lookup if service role isn't configured
  }

  await Promise.allSettled(tasks);
}

export async function notifyOrderStatusUpdated({
  orderId,
  newStatus,
}: {
  orderId: string;
  newStatus: string;
}) {
  try {
    const adminClient = createAdminClient();
    const { data: order } = await adminClient
      .from('orders')
      .select('user_id, shipping_name')
      .eq('id', orderId)
      .single();

    if (!order?.user_id) return;
    const { data: userRes } = await adminClient.auth.admin.getUserById(order.user_id);
    const email = userRes?.user?.email;
    if (!email) return;

    const shortRef = orderId.slice(0, 8).toUpperCase();
    await sendEmail({
      to: email,
      subject: `Order #${shortRef} Update: ${newStatus.toUpperCase()} — Hide and Wear`,
      text: `Hi ${order.shipping_name}, your Hide and Wear order #${shortRef} status is now: ${newStatus}.`,
      html: `<p>Hi ${escapeHtml(order.shipping_name)},</p>
        <p>Your order <strong>#${shortRef}</strong> has been updated to status: <strong>${escapeHtml(newStatus)}</strong>.</p>`,
    });
  } catch {
    // Graceful no-op on failure
  }
}
