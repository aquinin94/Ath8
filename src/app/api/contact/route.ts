import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

// Envía el formulario "Send us a message" de la landing por SMTP al buzón
// de ATHL8. Envía desde notify@athl8nutrition.com hacia hello@athl8nutrition.com.
// Las credenciales viven solo en el servidor (.env.local / variables de Vercel):
//   SMTP_HOST, SMTP_PORT, SMTP_USER (notify@...), SMTP_PASS (contraseña de notify@)
//   CONTACT_TO   (opcional, por defecto hello@athl8nutrition.com)
//   SMTP_FROM    (opcional, por defecto SMTP_USER; Hostinger exige que coincida)
export const runtime = "nodejs";

const contactSchema = z.object({
  nombre: z.string().trim().min(2).max(100),
  correo: z.email().max(200),
  mensaje: z.string().trim().min(10).max(5000),
  // Honeypot: campo oculto que solo rellenan los bots.
  hp_check: z.string().max(0).optional(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid form data" }, { status: 400 });
  }
  const { nombre, correo, mensaje } = parsed.data;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.error("Contact form: SMTP is not configured (SMTP_HOST/SMTP_USER/SMTP_PASS).");
    return NextResponse.json(
      { ok: false, error: "Email service is not configured" },
      { status: 500 },
    );
  }

  const port = Number(SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  try {
    await transporter.sendMail({
      from: `"ATHL8 website" <${process.env.SMTP_FROM || SMTP_USER}>`,
      to: process.env.CONTACT_TO || "hello@athl8nutrition.com",
      replyTo: { name: nombre, address: correo },
      subject: `New message from ${nombre} (athl8nutrition.com)`,
      text: `Name: ${nombre}\nEmail: ${correo}\n\n${mensaje}`,
    });
  } catch (err) {
    console.error("Contact form: failed to send email", err);
    return NextResponse.json({ ok: false, error: "Could not send the message" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
