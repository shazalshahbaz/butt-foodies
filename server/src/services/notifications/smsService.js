export const isSmsConfigured = () =>
  Boolean(process.env.SMS_API_URL && process.env.SMS_API_KEY);

export const sendSms = async ({ to, message }) => {
  if (!isSmsConfigured()) {
    return {
      ok: false,
      status: 'Disabled',
      provider: process.env.SMS_PROVIDER_NAME || 'unconfigured',
      error: 'SMS provider credentials missing in server/.env (SMS_API_URL, SMS_API_KEY).',
    };
  }

  try {
    // Generic approved HTTP SMS provider call using native Node fetch (v18+)
    const response = await fetch(process.env.SMS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.SMS_API_KEY}`,
      },
      body: JSON.stringify({
        to,
        from: process.env.SMS_SENDER_ID || 'ButtFoodies',
        message,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        status: 'Failed',
        provider: process.env.SMS_PROVIDER_NAME || 'sms_api',
        error: data.message || `SMS provider returned HTTP ${response.status}`,
      };
    }

    return {
      ok: true,
      status: 'Sent',
      provider: process.env.SMS_PROVIDER_NAME || 'sms_api',
      providerMessageId: data.id || data.messageId || '',
    };
  } catch (err) {
    return {
      ok: false,
      status: 'Failed',
      provider: process.env.SMS_PROVIDER_NAME || 'sms_api',
      error: err.message,
    };
  }
};