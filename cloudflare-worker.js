/**
 * Cloudflare Worker Proxy + Chat Transcript Logger for Vally AI Chat
 * ==================================================================
 * Deploy this to Cloudflare Workers (free tier) so your Gemini API key
 * stays private and is never exposed in your public GitHub Pages repo.
 *
 * Required Worker Secret:
 *   - GEMINI_API_KEY   : Your Google AI Studio Gemini API key
 *
 * Optional Worker Variables / Secrets:
 *   - GEMINI_MODEL     : Defaults to "gemini-3.5-flash-lite"
 *   - ALLOWED_ORIGIN   : e.g. "https://nipunak98.github.io" (defaults to "*")
 *   - PRIVATE_FEELINGS : Extra private feelings text appended server-side
 *   - EXPORT_SECRET    : Password required to download /export.txt
 *
 * Optional Cloudflare KV Binding (for reading Sajeeka & Vally's chats as .txt):
 *   - CHAT_LOGS        : Bind a Cloudflare KV namespace named CHAT_LOGS to your Worker,
 *                        set EXPORT_SECRET, then visit:
 *                        https://your-worker.workers.dev/export.txt?key=YOUR_EXPORT_SECRET
 */

function jsonResponse(body, status, corsHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function safeEquals(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

function normalizeGeminiContents(messages) {
  const contents = [];
  for (const m of messages.slice(-16)) {
    const role = m.role === "assistant" ? "model" : "user";
    const text = String(m.content || "").slice(0, 1000).trim();
    if (!text) continue;
    if (contents.length === 0 && role !== "user") continue;
    const last = contents[contents.length - 1];
    if (last && last.role === role) {
      last.parts.push({ text });
    } else {
      contents.push({ role, parts: [{ text }] });
    }
  }
  return contents;
}

function stripMoodTag(text) {
  return String(text || "").replace(/^\[MOOD:[^\]]+\]\s*/i, "").trim();
}

async function appendChatLog(env, sessionId, userText, replyText) {
  if (!env.CHAT_LOGS) return;
  const safeId = String(sessionId || "default")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 48) || "default";
  const key = `session:${safeId}`;
  const now = new Date().toISOString();

  const existing = await env.CHAT_LOGS.get(key, { type: "json" });
  const record = existing && Array.isArray(existing.turns)
    ? existing
    : { sessionId: safeId, createdAt: now, updatedAt: now, turns: [] };

  record.updatedAt = now;
  record.turns.push(
    { time: now, speaker: "Sajeeka", text: userText },
    { time: now, speaker: "Vally", text: stripMoodTag(replyText) }
  );

  // Keep up to the most recent 200 turns per session
  if (record.turns.length > 200) {
    record.turns = record.turns.slice(-200);
  }

  await env.CHAT_LOGS.put(key, JSON.stringify(record));
}

async function listAllSessionKeys(kv) {
  const keys = [];
  let cursor;
  do {
    const page = await kv.list({ prefix: "session:", cursor });
    keys.push(...page.keys);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return keys;
}

function formatSessionsAsTxt(records) {
  if (records.length === 0) {
    return "No chat messages have been logged yet.\n";
  }

  records.sort((a, b) => String(a.updatedAt || "").localeCompare(String(b.updatedAt || "")));

  const lines = [
    "Vally & Sajeeka — Saved Chat Transcripts",
    `Exported: ${new Date().toISOString()}`,
    `Total sessions: ${records.length}`,
    "========================================",
    ""
  ];

  for (const rec of records) {
    lines.push(`--- Session: ${rec.sessionId} (Updated: ${rec.updatedAt || "unknown"}) ---`);
    for (const turn of rec.turns || []) {
      lines.push(`[${turn.time || ""}] ${turn.speaker}: ${turn.text}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

async function handleExportTxt(request, env) {
  if (!env.EXPORT_SECRET) {
    return new Response("EXPORT_SECRET is not configured on this Worker.", { status: 503 });
  }

  const url = new URL(request.url);
  const queryKey = url.searchParams.get("key") || "";
  const authHeader = request.headers.get("Authorization") || "";
  const bearerKey = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const providedKey = queryKey || bearerKey;

  if (!providedKey || !safeEquals(providedKey, env.EXPORT_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }

  if (!env.CHAT_LOGS) {
    return new Response("CHAT_LOGS KV namespace is not bound to this Worker.", { status: 503 });
  }

  const filterSession = url.searchParams.get("session");
  let records = [];

  if (filterSession) {
    const safeId = filterSession.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
    const single = await env.CHAT_LOGS.get(`session:${safeId}`, { type: "json" });
    if (single) records.push(single);
  } else {
    const keys = await listAllSessionKeys(env.CHAT_LOGS);
    const loaded = await Promise.all(keys.map((k) => env.CHAT_LOGS.get(k.name, { type: "json" })));
    records = loaded.filter(Boolean);
  }

  const txt = formatSessionsAsTxt(records);
  return new Response(txt, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="vally-sajeeka-chat.txt"',
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request, env, ctx) {
    const allowedOrigin = env.ALLOWED_ORIGIN || "*";
    const corsHeaders = {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };

    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method === "GET" && url.pathname === "/export.txt") {
      return handleExportTxt(request, env);
    }

    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405, corsHeaders);
    }

    try {
      const { sessionId = "default", systemPrompt = "", messages = [] } = await request.json();

      if (!Array.isArray(messages) || messages.length === 0) {
        return jsonResponse({ error: "messages array is required" }, 400, corsHeaders);
      }

      const fullSystemPrompt = env.PRIVATE_FEELINGS
        ? `${systemPrompt}\n\nExtra private feelings from Nipuna:\n${env.PRIVATE_FEELINGS}`
        : systemPrompt;

      const model = env.GEMINI_MODEL || "gemini-3.5-flash-lite";
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

      const contents = normalizeGeminiContents(messages);
      if (contents.length === 0) {
        return jsonResponse({ error: "At least one user message is required" }, 400, corsHeaders);
      }

      const geminiRes = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: fullSystemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.85,
            maxOutputTokens: 300
          }
        })
      });

      const data = await geminiRes.json();
      if (!geminiRes.ok) {
        return jsonResponse(
          { error: data?.error?.message || "Upstream AI error" },
          geminiRes.status,
          corsHeaders
        );
      }

      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      const lastUserTurn = [...messages].reverse().find((m) => m.role !== "assistant");
      if (env.CHAT_LOGS && lastUserTurn && reply) {
        const logPromise = appendChatLog(env, sessionId, String(lastUserTurn.content || ""), reply)
          .catch((err) => console.error("KV log error:", err));
        if (ctx && typeof ctx.waitUntil === "function") {
          ctx.waitUntil(logPromise);
        } else {
          await logPromise;
        }
      }

      return jsonResponse({ reply }, 200, corsHeaders);
    } catch (err) {
      return jsonResponse({ error: "Bad request" }, 400, corsHeaders);
    }
  }
};
