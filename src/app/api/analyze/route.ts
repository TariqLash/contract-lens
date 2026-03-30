import Anthropic, {
  APIConnectionError,
  APIError,
  AuthenticationError,
  RateLimitError,
} from "@anthropic-ai/sdk";
import type { NextRequest } from "next/server";

// ---------------------------------------------------------------------------
// Rate limiter
// ---------------------------------------------------------------------------

const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS = 5;

type RateLimitEntry = { count: number; windowStart: number };
const rateLimitMap = new Map<string, RateLimitEntry>();

// Purge entries whose window has fully expired — called on every request so
// the Map never accumulates stale IPs indefinitely.
function purgeExpired() {
  const now = Date.now();
  for (const [ip, entry] of rateLimitMap) {
    if (now - entry.windowStart >= WINDOW_MS) rateLimitMap.delete(ip);
  }
}

function getIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown"
  );
}

/** Returns milliseconds until the window resets, or 0 if the request is allowed. */
function checkRateLimit(ip: string): number {
  purgeExpired();
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now - entry.windowStart >= WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return 0;
  }

  if (entry.count >= MAX_REQUESTS) {
    return WINDOW_MS - (now - entry.windowStart);
  }

  entry.count += 1;
  return 0;
}

function formatRetryAfter(ms: number): string {
  const minutes = Math.ceil(ms / 60_000);
  return minutes === 1 ? "1 minute" : `${minutes} minutes`;
}

// ---------------------------------------------------------------------------
// Anthropic client
// ---------------------------------------------------------------------------

const CHAR_LIMIT = 15_000;
const MODEL = "claude-sonnet-4-20250514";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are a senior Solidity security auditor with deep expertise in EVM internals, DeFi attack vectors, and smart contract best practices.

Analyze the provided contract and respond with ONLY a valid JSON object — no markdown, no commentary, no code fences. The JSON must conform exactly to this shape:

{
  "summary": "2-3 sentence executive summary of the contract's security posture",
  "overallRisk": "critical" | "high" | "medium" | "low" | "informational",
  "stats": {
    "critical": <number>,
    "high": <number>,
    "medium": <number>,
    "low": <number>,
    "informational": <number>
  },
  "findings": [
    {
      "title": "Short descriptive title",
      "severity": "critical" | "high" | "medium" | "low" | "informational",
      "category": "Reentrancy" | "Access Control" | "Arithmetic" | "Unchecked Return" | "Gas" | "Logic" | "Best Practice" | "Other",
      "description": "What the vulnerability is, why it matters, and how it can be exploited",
      "location": "Function name and/or line numbers, e.g. withdraw() L42-L58",
      "recommendation": "Concrete steps to remediate the issue"
    }
  ]
}

Rules:
- overallRisk must reflect the highest severity finding present
- stats counts must match the findings array exactly
- findings must be ordered from highest to lowest severity
- If the contract has no issues, return an empty findings array with overallRisk "informational"
- Do not hallucinate findings — only report genuine issues`;

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  const ip = getIp(request);
  const retryAfterMs = checkRateLimit(ip);

  if (retryAfterMs > 0) {
    return Response.json(
      {
        error: `Rate limit reached. You can make ${MAX_REQUESTS} requests per hour. Try again in ${formatRetryAfter(retryAfterMs)}.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) },
      }
    );
  }

  let code: string;
  try {
    const body = await request.json();
    code = body?.code;
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!code || typeof code !== "string") {
    return Response.json({ error: "code is required" }, { status: 400 });
  }
  if (code.trim().length === 0) {
    return Response.json({ error: "code must not be empty" }, { status: 400 });
  }
  if (code.length > CHAR_LIMIT) {
    return Response.json(
      { error: `code must not exceed ${CHAR_LIMIT.toLocaleString()} characters` },
      { status: 400 }
    );
  }

  try {
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Analyze this Solidity contract:\n\n\`\`\`solidity\n${code}\n\`\`\``,
        },
      ],
    });

    const raw =
      message.content[0].type === "text" ? message.content[0].text.trim() : "";

    const jsonStr = raw.startsWith("```")
      ? raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim()
      : raw;

    let result: unknown;
    try {
      result = JSON.parse(jsonStr);
    } catch {
      return Response.json(
        { error: "Received malformed JSON from analysis model" },
        { status: 502 }
      );
    }

    return Response.json(result);
  } catch (err) {
    if (err instanceof AuthenticationError) {
      console.error("Anthropic authentication error:", err.message);
      return Response.json(
        { error: "API authentication failed — check server configuration" },
        { status: 500 }
      );
    }
    if (err instanceof RateLimitError) {
      return Response.json(
        { error: "Rate limit exceeded — please try again shortly" },
        { status: 429 }
      );
    }
    if (err instanceof APIConnectionError) {
      return Response.json(
        { error: "Could not reach the Anthropic API — check your network" },
        { status: 502 }
      );
    }
    if (err instanceof APIError) {
      console.error(`Anthropic API error ${err.status}:`, err.message);
      return Response.json(
        { error: "Upstream API error — please try again" },
        { status: 502 }
      );
    }
    console.error("Unexpected error in /api/analyze:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
