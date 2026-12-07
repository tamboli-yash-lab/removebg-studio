const DAILY_LIMIT = 5;
const TTL_SECONDS = 86400; // 24 hours
const DEFAULT_PROMO_CODES = 'POSTER24,INSTA50,KARIGARVIP,XMAS24';

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

async function redisCommand(url, token, commandParts) {
  const endpoint = `${url.replace(/\/+$/, '')}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commandParts),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Upstash Redis error (${response.status}): ${text}`);
  }

  const data = await response.json();
  return data.result;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  const { action, code } = body || {};
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const promoCodesRaw = process.env.PROMO_CODES || DEFAULT_PROMO_CODES;
  const validCodes = promoCodesRaw
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);

  // Graceful Local/Fallback Mode when Upstash Redis is not configured
  if (!redisUrl || !redisToken) {
    if (action === 'status') {
      return res.status(200).json({
        remaining: DAILY_LIMIT,
        limit: DAILY_LIMIT,
        unlimited: false,
        fallback: true,
      });
    }
    if (action === 'consume') {
      return res.status(200).json({
        allowed: true,
        remaining: DAILY_LIMIT,
        limit: DAILY_LIMIT,
        unlimited: false,
        fallback: true,
      });
    }
    if (action === 'redeem') {
      const normalized = String(code || '').trim().toUpperCase();
      if (normalized && validCodes.includes(normalized)) {
        return res.status(200).json({
          success: true,
          unlimited: true,
          fallback: true,
        });
      }
      return res.status(400).json({
        success: false,
        error: 'Invalid promo code. Please check and try again.',
      });
    }
    return res.status(400).json({ error: 'Unknown action' });
  }

  const ip = getClientIp(req);
  const promoKey = `promo:${ip}`;
  const dailyKey = `daily:${ip}:${getTodayDateString()}`;

  try {
    const hasPromo = Boolean(await redisCommand(redisUrl, redisToken, ['GET', promoKey]));

    if (action === 'status') {
      if (hasPromo) {
        return res.status(200).json({
          remaining: DAILY_LIMIT,
          limit: DAILY_LIMIT,
          unlimited: true,
        });
      }
      const countRaw = await redisCommand(redisUrl, redisToken, ['GET', dailyKey]);
      const used = Number.parseInt(countRaw || '0', 10) || 0;
      const remaining = Math.max(0, DAILY_LIMIT - used);
      return res.status(200).json({
        remaining,
        limit: DAILY_LIMIT,
        unlimited: false,
      });
    }

    if (action === 'consume') {
      if (hasPromo) {
        return res.status(200).json({
          allowed: true,
          remaining: DAILY_LIMIT,
          limit: DAILY_LIMIT,
          unlimited: true,
        });
      }

      const countRaw = await redisCommand(redisUrl, redisToken, ['GET', dailyKey]);
      const used = Number.parseInt(countRaw || '0', 10) || 0;

      if (used >= DAILY_LIMIT) {
        return res.status(200).json({
          allowed: false,
          remaining: 0,
          limit: DAILY_LIMIT,
          unlimited: false,
        });
      }

      const newCount = await redisCommand(redisUrl, redisToken, ['INCR', dailyKey]);
      if (newCount === 1) {
        await redisCommand(redisUrl, redisToken, ['EXPIRE', dailyKey, String(TTL_SECONDS)]);
      }

      const remaining = Math.max(0, DAILY_LIMIT - newCount);
      return res.status(200).json({
        allowed: true,
        remaining,
        limit: DAILY_LIMIT,
        unlimited: false,
      });
    }

    if (action === 'redeem') {
      const normalized = String(code || '').trim().toUpperCase();
      if (!normalized || !validCodes.includes(normalized)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid promo code. Please check and try again.',
        });
      }

      await redisCommand(redisUrl, redisToken, ['SET', promoKey, '1', 'EX', String(TTL_SECONDS)]);
      return res.status(200).json({
        success: true,
        unlimited: true,
      });
    }

    return res.status(400).json({ error: 'Unknown action' });
  } catch (err) {
    console.error('Gate API error:', err);
    // Graceful fallback if Redis is temporarily unreachable
    return res.status(200).json({
      allowed: true,
      remaining: DAILY_LIMIT,
      limit: DAILY_LIMIT,
      unlimited: false,
      fallback: true,
    });
  }
}
