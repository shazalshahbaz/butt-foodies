const normalizeWhatsAppNumber = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return digits;
};

export const isWhatsAppConfigured = () =>
  Boolean(process.env.WHATSAPP_API_URL && process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

export const sendWhatsApp = async ({ to, message, templateName, orderNumber }) => {
  if (!isWhatsAppConfigured()) {
    return {
      ok: false,
      status: 'Disabled',
      provider: 'meta_whatsapp_cloud',
      error:
        'WhatsApp Business Platform credentials missing in server/.env (WHATSAPP_API_URL, WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID).',
    };
  }

  try {
    const endpoint = `${process.env.WHATSAPP_API_URL.replace(/\/$/, '')}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

    const payload = {
      messaging_product: 'whatsapp',
      to: normalizeWhatsAppNumber(to),
      type: templateName ? 'template' : 'text',
      ...(templateName
        ? {
            template: {
              name: templateName,
              language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
              components: [
                {
                  type: 'body',
                  parameters: [{ type: 'text', text: String(orderNumber || '') }],
                },
              ],
            },
          }
        : { text: { body: message } }),
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        status: 'Failed',
        provider: 'meta_whatsapp_cloud',
        error: data?.error?.message || `WhatsApp API returned HTTP ${response.status}`,
      };
    }

    return {
      ok: true,
      status: 'Sent',
      provider: 'meta_whatsapp_cloud',
      providerMessageId: data?.messages?.[0]?.id || '',
    };
  } catch (err) {
    return {
      ok: false,
      status: 'Failed',
      provider: 'meta_whatsapp_cloud',
      error: err.message,
    };
  }
};