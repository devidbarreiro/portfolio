import { Resend } from "resend"
import { NextResponse } from "next/server"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json()

    // Validación básica
    if (!name || !email || !message) {
      return NextResponse.json({ error: "Todos los campos son requeridos" }, { status: 400 })
    }

    const { data, error } = await resend.emails.send({
      from: "David Barreiro <david@resend.dev>",
      to: ["dev.idbarreiro@gmail.com"], // Usando email verificado en Resend
      replyTo: email, // Email del usuario que envía el mensaje
      subject: `Nuevo mensaje de ${name} desde tu portfolio`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #0ea5e9; padding-bottom: 10px;">
            Nuevo mensaje desde tu portfolio
          </h2>
          
          <div style="margin: 20px 0;">
            <p style="margin: 10px 0;">
              <strong>Nombre:</strong> ${name}
            </p>
            <p style="margin: 10px 0;">
              <strong>Email:</strong> ${email}
            </p>
          </div>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p style="margin: 0; color: #555; line-height: 1.6;">
              ${message.replace(/\n/g, "<br>")}
            </p>
          </div>
          
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          
          <p style="color: #888; font-size: 12px;">
            Este mensaje fue enviado desde el formulario de contacto de tu portfolio.
          </p>
        </div>
      `,
    })

    if (error) {
      console.error("[v0] Error sending email:", error)
      return NextResponse.json({ error: "Error al enviar el email" }, { status: 500 })
    }

    console.log("[v0] Email sent successfully:", data)
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("[v0] Server error:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
