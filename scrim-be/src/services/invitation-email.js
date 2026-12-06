export async function sendInvitationEmail({ id, email, name, teamName, token }) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.INVITE_EMAIL_FROM?.trim();
  if (!apiKey || !from) return "unconfigured";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `team-invitation-${id}`,
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Scrimmage багийн урилга",
        text: [
          name ? `Сайн уу, ${name}!` : "Сайн уу!",
          `Таныг Scrimmage дээрх «${teamName}» багт урьж байна.`,
          `Урилгын код: ${token}`,
          "Код 24 цагийн турш хүчинтэй. Урилгын талаар дасгалжуулагчтайгаа холбогдоорой.",
        ].join("\n\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? "accepted" : "unconfirmed";
  } catch {
    return "unconfirmed";
  }
}
