const FIREBASE_API_KEY = "AIzaSyBLO0EFsRLqu9fm4yA9WO_JX6T3qdyKAWo";
const LIVEKIT_URL = "wss://slutan-paradise-1jthhvxk.livekit.cloud";
const APP_ORIGIN = "https://sultan-paradise.web.app";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": APP_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Vary": "Origin"
    }
  });
}

function base64url(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function createLiveKitToken(identity, room, apiKey, apiSecret) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({
    iss: apiKey,
    sub: identity,
    iat: now,
    nbf: now,
    exp: now + 3600,
    video: {
      roomJoin: true,
      room,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true
    }
  }));

  const message = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(apiSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message)
  );

  let binary = "";
  for (const byte of new Uint8Array(signature)) {
    binary += String.fromCharCode(byte);
  }

  const encoded = btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  return `${message}.${encoded}`;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": APP_ORIGIN,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Vary": "Origin"
        }
      });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    if (request.headers.get("Origin") !== APP_ORIGIN) {
      return json({ error: "Origin not allowed" }, 403);
    }

    if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET) {
      return json({ error: "Voice service is not configured yet" }, 503);
    }

    const authorization = request.headers.get("Authorization") || "";
    const idToken = authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : "";

    if (!idToken) {
      return json({ error: "Please sign in first" }, 401);
    }

    try {
      const verifyResponse = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken })
        }
      );

      if (!verifyResponse.ok) {
        return json({ error: "Invalid or expired login session" }, 401);
      }

      const userData = await verifyResponse.json();
      const user = userData.users?.[0];

      if (!user?.localId || user.disabled) {
        return json({ error: "Account is unavailable" }, 401);
      }

      const body = await request.json();
      const roomName = String(body.roomName || "").trim();

      if (!/^[a-zA-Z0-9_-]{2,64}$/.test(roomName)) {
        return json({ error: "Invalid room name" }, 400);
      }

      const token = await createLiveKitToken(
        user.localId,
        roomName,
        env.LIVEKIT_API_KEY,
        env.LIVEKIT_API_SECRET
      );

      return json({
        token,
        serverUrl: LIVEKIT_URL,
        identity: user.localId,
        roomName,
        expiresIn: 3600
      });
    } catch {
      return json({ error: "Unable to create voice token" }, 500);
    }
  }
};
