const { createHmac } = require('node:crypto')

const allowedOrigins = [
  'https://sultan-paradise.vercel.app',
  'https://sultan-paradise.web.app'
]

function signToken(payload, secret) {
  const header = Buffer.from(JSON.stringify({
    alg: 'HS256',
    typ: 'JWT'
  })).toString('base64url')

  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const unsigned = `${header}.${body}`
  const signature = createHmac('sha256', secret)
    .update(unsigned)
    .digest('base64url')

  return `${unsigned}.${signature}`
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin

  if (!allowedOrigins.includes(origin)) {
    return res.status(403).json({ error: 'Origin not allowed.' })
  }

  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Vary', 'Origin')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(204).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  try {
    const apiKey = process.env.FIREBASE_API_KEY
    const livekitKey = process.env.LIVEKIT_API_KEY
    const livekitSecret = process.env.LIVEKIT_API_SECRET
    const livekitUrl = process.env.LIVEKIT_URL

    if (!apiKey || !livekitKey || !livekitSecret || !livekitUrl) {
      throw new Error('Server environment is not configured.')
    }

    const authorization = req.headers.authorization || ''
    const idToken = authorization.startsWith('Bearer ')
      ? authorization.slice(7)
      : ''

    if (!idToken) {
      return res.status(401).json({ error: 'Authentication required.' })
    }

    const firebaseResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      }
    )

    const firebaseData = await firebaseResponse.json()
    const user = firebaseData.users && firebaseData.users[0]

    if (!firebaseResponse.ok || !user || user.disabled) {
      return res.status(401).json({ error: 'Invalid Firebase session.' })
    }

    const roomName = String(req.body?.roomName || '')
      .trim()
      .toLowerCase()

    if (!/^[a-z0-9_-]{2,64}$/.test(roomName)) {
      return res.status(400).json({ error: 'Invalid room name.' })
    }

    const now = Math.floor(Date.now() / 1000)

    const token = signToken({
      iss: livekitKey,
      sub: user.localId,
      name: user.displayName || user.email || user.localId,
      nbf: now,
      iat: now,
      exp: now + 3600,
      video: {
        roomJoin: true,
        room: roomName,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true
      }
    }, livekitSecret)

    return res.status(200).json({
      serverUrl: livekitUrl,
      token
    })
  } catch (error) {
    console.error('LiveKit token error:', error)
    return res.status(500).json({
      error: 'Could not create voice access token.'
    })
  }
}
