const axios = require("axios");

/**
 * WhatsApp ticket delivery through the Meta WhatsApp Cloud API.
 *
 * .env:
 *   WHATSAPP_TOKEN              permanent access token
 *   WHATSAPP_PHONE_NUMBER_ID    the sending number's ID
 *   WHATSAPP_NEWYEAR_TEMPLATE   approved template name (REQUIRED for first contact —
 *                               WhatsApp only allows free text inside a 24h window)
 *   WHATSAPP_TEMPLATE_LANG      template language, default "en"
 *   SITE_URL                    public site, default https://membership.boxandcross.com
 *
 * The template body must have 5 variables, in this order:
 *   {{1}} name  {{2}} event + date  {{3}} ticket (e.g. "Couple · 2 people")
 *   {{4}} ticket code  {{5}} ticket link (shows the QR)
 */
const GRAPH = "https://graph.facebook.com/v20.0";

const configured = () => !!(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

const toE164 = (phone) => {
  const d = String(phone || "").replace(/\D/g, "");
  if (d.length === 10) return `91${d}`;
  if (d.length === 12 && d.startsWith("91")) return d;
  return d;
};

const ticketLink = (code) =>
  `${(process.env.SITE_URL || "https://membership.boxandcross.com").replace(/\/$/, "")}/newyear-ticket/${code}`;

const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

/** @returns {Promise<{ok:boolean, id?:string, error?:string}>} never throws */
async function sendNewYearTicket(ticket, event) {
  if (!configured()) {
    return { ok: false, error: "WhatsApp is not configured (WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID)" };
  }
  const to = toE164(ticket.phone);
  const link = ticketLink(ticket.ticketCode);
  const ticketText = `${event.tickets?.[ticket.ticketType]?.label || cap(ticket.ticketType)} · ${ticket.people} ${ticket.people > 1 ? "people" : "person"}`;
  const eventText = `${event.eventName} · ${event.eventDate}`;

  const template = process.env.WHATSAPP_NEWYEAR_TEMPLATE;
  const body = template
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
          components: [
            {
              type: "body",
              parameters: [ticket.name, eventText, ticketText, ticket.ticketNo || ticket.ticketCode, link].map((text) => ({
                type: "text",
                text: String(text),
              })),
            },
          ],
        },
      }
    : {
        // Free text only reaches people who messaged you in the last 24 hours
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: {
          body:
            `🎟️ *${eventText}*\n\nHi ${ticket.name}, you're in!\n` +
            `Ticket: ${ticketText}\nTicket no: *${ticket.ticketNo || ticket.ticketCode}*\n\n` +
            `Show this QR at the entry: ${link}\n18+ · ID checked at entry.`,
          preview_url: true,
        },
      };

  try {
    const { data } = await axios.post(`${GRAPH}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, body, {
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` },
      timeout: 15000,
    });
    return { ok: true, id: data?.messages?.[0]?.id };
  } catch (e) {
    const msg = e.response?.data?.error?.message || e.message;
    return { ok: false, error: String(msg).slice(0, 300) };
  }
}

module.exports = { sendNewYearTicket, configured, ticketLink };
