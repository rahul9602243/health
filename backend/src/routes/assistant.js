import { Router } from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { optionalAuth } from '../middleware/auth.js';
import { env } from '../config/env.js';
import { encryptField } from '../utils/crypto.js';

const router = Router();

const chatSchema = z.object({
  message: z.string().min(1).max(1200),
  language: z.enum(['en', 'hi', 'hinglish']).default('en'),
  sessionId: z.string().max(80).default('default-session'),
});

function buildStructuredReply(message, language) {
  const lower = message.toLowerCase();
  const isHindi =
    language === 'hi' ||
    language === 'hinglish' ||
    /mujhe|dard|cramps ho|kya karu|madad|pet|period aa/.test(lower);

  if (/cramp|dard|pain|pet/.test(lower)) {
    return {
      reply: isHindi
        ? 'Pet ke nichle hisse par garm compress ya heating pad 15 minute rakhein aur 5 minute gentle stretching karein. Agar dard tez ho raha hai to aap hamari Cramp Relief routine dekh sakti hain ya najdeeki 24/7 pharmacy se pain-relief Essentials mangwa sakti hain.'
        : 'Try a warm compress across your lower abdomen for 15 minutes and 5 minutes of gentle pelvic stretching. Stay hydrated with warm ginger-ajwain water. Would you like to open the guided Cramp Relief routine or check nearby 24/7 pharmacies?',
      suggestedAction: { label: 'Open Cramp Relief Routine', route: '/dashboard', tab: 'routine' },
      phaseTag: 'menstrual',
      spokenLang: isHindi ? 'hi-IN' : 'en-IN',
    };
  }

  if (/stretch|yoga|exercise|workout|routine/.test(lower)) {
    return {
      reply: isHindi
        ? 'Yeh 3 aasaan stretches try karein: 1) Supported Child Pose (Balasana) 2 minute, 2) Cat-Cow breathing 10 slow rounds, 3) Reclined Butterfly (Supta Baddha Konasana) pillow ke saath 3 minute. Dheere saans lein aur zyada zor na lagayein.'
        : 'Start with three gentle floor stretches: 1) Supported Child’s Pose (Balasana) for 2 minutes, 2) Slow Cat-Cow mobility for 10 breaths, and 3) Reclined Butterfly (Supta Baddha Konasana) over cushions for 3 minutes. Pause if anything feels sharp.',
      suggestedAction: { label: 'Book 1-hr At-Home Guide', route: '/gym' },
      phaseTag: 'menstrual',
      spokenLang: isHindi ? 'hi-IN' : 'en-IN',
    };
  }

  if (/diet|food|khana|eat|iron|pcos|pcod/.test(lower)) {
    return {
      reply: isHindi
        ? 'Period days mein iron-rich aur warm khana lein: palak dal, moong khichdi, roasted chana with jaggery, aur beetroot-amla juice. PCOD care ke liye maida aur meethi drinks kam karein, har meal mein protein aur fiber add karein.'
        : 'Focus on warm, iron-rich foods during period days—palak dal, moong khichdi, dates, and roasted chana with jaggery. For PCOD support, pair complex carbs (jowar, bajra, oats) with protein and fiber, and sip unsweetened spearmint tea.',
      suggestedAction: { label: 'View Phase Diet Chart', route: '/pcod' },
      phaseTag: 'pcod',
      spokenLang: isHindi ? 'hi-IN' : 'en-IN',
    };
  }

  if (/sos|emergency|pad|medicine|shop|pharmacy|urgent/.test(lower)) {
    return {
      reply: isHindi
        ? 'Emergency pads ya pain-relief essentials ke liye aap turant Emergency SOS Map khol sakti hain. Wahan Jaipur ke 24/7 medical shops 5 km ke andar call aur delivery options ke saath list hain.'
        : 'You can open the Emergency SOS Map right away to locate verified 24/7 pharmacies within 5 km in Jaipur with one-tap calling, directions, and urgent home delivery dispatch.',
      suggestedAction: { label: 'Launch Emergency SOS', route: '/sos' },
      phaseTag: 'sos',
      spokenLang: isHindi ? 'hi-IN' : 'en-IN',
    };
  }

  return {
    reply: isHindi
      ? 'Main Nari Vita Cycle Care hoon. Aap cramps relief, gentle stretches, phase-wise diet, PCOD/PCOS patterns, ya 24/7 emergency pharmacy ke baare mein Hindi ya English mein pooch sakti hain.'
      : 'I am Nari Vita Cycle Care. Ask me in English or Hindi about cramp relief, gentle period-day stretches, phase-specific nutrition, PCOD/PCOS patterns, or nearby 24/7 emergency pharmacies.',
    suggestedAction: { label: 'Check PCOD/PCOS Guard', route: '/pcod' },
    phaseTag: 'general',
    spokenLang: isHindi ? 'hi-IN' : 'en-IN',
  };
}

async function callOptionalLlm(message, language) {
  if (!env.llmApiKey) return null;
  // Supports Gemini REST API when LLM_API_KEY is configured in production
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${env.llmModel}:generateContent?key=${env.llmApiKey}`;
    const systemPrompt =
      'You are Nari Vita Cycle Care, a calm, clinically grounded Indian women’s menstrual wellness assistant. Respond concisely (under 90 words) in the user’s language (English or Hinglish/Hindi). Never diagnose disease; recommend consulting a gynaecologist for severe pain or persistent irregular cycles. Do not use emojis.';
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\nLanguage preference: ${language}\nUser: ${message}` }],
          },
        ],
      }),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text ? text.trim() : null;
  } catch {
    return null;
  }
}

router.post('/chat', optionalAuth, async (req, res, next) => {
  try {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Message text is required' });
    }
    const { message, language, sessionId } = parsed.data;
    const structured = buildStructuredReply(message, language);
    const llmText = await callOptionalLlm(message, language);
    const finalReply = llmText || structured.reply;

    if (req.user?.sub) {
      await query(
        `INSERT INTO assistant_messages (user_id, session_id, role, language, content_enc)
         VALUES ($1,$2,'user',$3,$4), ($1,$2,'assistant',$3,$5)`,
        [req.user.sub, sessionId, language, encryptField(message), encryptField(finalReply)]
      ).catch(() => {});
    }

    return res.json({
      reply: finalReply,
      spokenLang: structured.spokenLang,
      suggestedAction: structured.suggestedAction,
      phaseTag: structured.phaseTag,
      engine: llmText ? 'llm' : 'clinical-rules',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
