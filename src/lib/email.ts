import { Resend } from "resend";

const FROM_EMAIL = "JL Realty <onboarding@resend.dev>";

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendApplicationConfirmation(to: string, name: string) {
  return getResend().emails.send({
    from: FROM_EMAIL,
    to,
    subject: "Application Received — JL Realty",
    html: `
      <h2>Thank you, ${name}!</h2>
      <p>We have received your rental application. Our team will review it and get back to you shortly.</p>
      <p>Best regards,<br/>JL Realty Management</p>
    `,
  });
}

export async function sendApplicationApproved(
  to: string,
  name: string,
  tempPassword: string
) {
  return getResend().emails.send({
    from: FROM_EMAIL,
    to,
    subject: "Application Approved — JL Realty",
    html: `
      <h2>Congratulations, ${name}!</h2>
      <p>Your rental application has been approved. You can now access your tenant portal.</p>
      <p><strong>Login Details:</strong></p>
      <ul>
        <li>Email: ${to}</li>
        <li>Temporary Password: ${tempPassword}</li>
      </ul>
      <p>Please log in and change your password as soon as possible.</p>
      <p>Best regards,<br/>JL Realty Management</p>
    `,
  });
}

export async function sendRentConfirmation(to: string, name: string, amount: number) {
  return getResend().emails.send({
    from: FROM_EMAIL,
    to,
    subject: "Rent Payment Received — JL Realty",
    html: `
      <h2>Payment Received</h2>
      <p>Hi ${name}, we have received your rent payment submission of $${amount.toFixed(2)}. It is currently under review.</p>
      <p>Best regards,<br/>JL Realty Management</p>
    `,
  });
}

export async function sendRentRejected(
  to: string,
  name: string,
  note: string
) {
  return getResend().emails.send({
    from: FROM_EMAIL,
    to,
    subject: "Rent Payment Issue — JL Realty",
    html: `
      <h2>Payment Review Update</h2>
      <p>Hi ${name}, your recent rent payment submission was not approved.</p>
      <p><strong>Manager Note:</strong> ${note}</p>
      <p>Please contact us or resubmit your payment.</p>
      <p>Best regards,<br/>JL Realty Management</p>
    `,
  });
}

export async function sendContactConfirmation(to: string, name: string) {
  return getResend().emails.send({
    from: FROM_EMAIL,
    to,
    subject: "We Received Your Message — JL Realty",
    html: `
      <h2>Thank you, ${name}!</h2>
      <p>We have received your message and will get back to you within 1-2 business days.</p>
      <p>Best regards,<br/>JL Realty Management</p>
    `,
  });
}

export async function sendContactToManager(
  name: string,
  email: string,
  message: string
) {
  const managerEmail = process.env.MANAGER_EMAIL || "manager@jlrealty.com";
  return getResend().emails.send({
    from: FROM_EMAIL,
    to: managerEmail,
    subject: `New Contact Form: ${name}`,
    html: `
      <h2>New Contact Submission</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    `,
  });
}

export async function sendLeaseExpiryWarning(
  to: string,
  name: string,
  endDate: string,
  address: string
) {
  return getResend().emails.send({
    from: FROM_EMAIL,
    to,
    subject: "Lease Expiring Soon — JL Realty",
    html: `
      <h2>Lease Expiry Reminder</h2>
      <p>Hi ${name}, your lease for <strong>${address}</strong> is expiring on <strong>${endDate}</strong>.</p>
      <p>Please contact your property manager to discuss renewal options.</p>
      <p>Best regards,<br/>JL Realty Management</p>
    `,
  });
}
