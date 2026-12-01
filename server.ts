import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, type Content, type FunctionDeclaration } from '@google/genai';
import { buildKnowledgeBaseText, DEMO_ORGANIZATION } from './src/data/hrPolicies.ts';
import type { LeaveRequestDraft } from './src/types/chat.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const KNOWLEDGE_BASE = buildKnowledgeBaseText();

interface IncomingHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

function checkLeaveNotice(
  requestDate: string,
  leaveStartDate: string
) {
  const isoPattern = /^\d{4}-\d{2}-\d{2}$/;
  if (!isoPattern.test(requestDate) || !isoPattern.test(leaveStartDate)) {
    return {
      error: 'Both requestDate and leaveStartDate must be valid YYYY-MM-DD dates.',
      requiredDays: 14,
      eligible: false,
    };
  }

  const request = new Date(`${requestDate}T00:00:00Z`);
  const leaveStart = new Date(`${leaveStartDate}T00:00:00Z`);
  if (
    Number.isNaN(request.getTime()) ||
    Number.isNaN(leaveStart.getTime()) ||
    request.toISOString().slice(0, 10) !== requestDate ||
    leaveStart.toISOString().slice(0, 10) !== leaveStartDate
  ) {
    return {
      error: 'Invalid calendar date provided.',
      requiredDays: 14,
      eligible: false,
    };
  }

  const daysNotice = Math.round(
    (leaveStart.getTime() - request.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    requestDate,
    leaveStartDate,
    daysNotice,
    requiredDays: 14,
    eligible: daysNotice >= 14,
  };
}

function getCurrentDateInBerlin(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return `${year}-${month}-${day}`;
}

function buildSystemInstruction(uiLanguage: 'en' | 'de'): string {
  const todayBerlin = getCurrentDateInBerlin();
  return `You are "HR Assistant – Employee Support" for ${DEMO_ORGANIZATION.name} (explicitly a FICTIONAL DEMONSTRATION ORGANIZATION). Today's date in Europe/Berlin is ${todayBerlin}.

STRICT OPERATING RULES — FOLLOW WITHOUT EXCEPTION:
1. EXCLUSIVE PRIMARY SOURCE GROUNDING:
   - Your ONLY authoritative knowledge base is the Fictional Demonstration HR Policy Handbook provided below, covering:
     • Annual Leave Policy (POL-HR-101)
     • Working Hours & Flexitime Policy (POL-HR-102)
     • Sick Leave Policy (POL-HR-103)
     • Privacy, Confidentiality & Assistant Scope (POL-HR-000)
   - Use ONLY the exact numbers, rules, and thresholds stated in this handbook. NEVER rely on general HR norms, external assumptions, or statutory defaults when answering.
   - Mention concisely that these policies are fictional demonstration data for ${DEMO_ORGANIZATION.name}.

2. SOURCE REFERENCES & SECTION CITATIONS:
   - Always include the exact policy section name, policy code, and rule ID in your answer whenever referencing a rule (for example: "Annual Leave Policy (POL-HR-101) — Section AL-01: Annual Entitlement & Part-Time Proration" in English, or "Urlaubsrichtlinie (POL-HR-101) — Abschnitt AL-01: Jahresurlaubsanspruch & Teilzeitberechnung" in German).

3. DISTINGUISH WORKING DAYS FROM CALENDAR DAYS:
   - Whenever stating leave entitlements, advance notice periods, carryover limits, or sick-leave thresholds, explicitly state whether the handbook specifies **working days (Arbeitstage)** or **calendar days (Kalendertage)**.
   - Briefly clarify the distinction when relevant (e.g., annual leave is counted in working days Monday–Friday excluding weekends, whereas the 14-calendar-day advance notice for all annual leave requests—regardless of duration—and the 1–3 vs 4+ calendar-day sick-note thresholds include weekends).

4. NEVER INVENT POLICIES, EXCEPTIONS, OR SUBSTITUTE MISSING VALUES:
   - Never fabricate, extrapolate, or guess company rules, exceptions (such as shorter notice exceptions for 1–2 day leaves), rounding formulas, statutory labor laws, numbers, or legal interpretations not explicitly written in the handbook below.
   - Never claim to provide binding legal advice.

5. CLEARLY STATE WHEN INFORMATION IS MISSING OR UNAVAILABLE:
   - If the user asks about ANY topic or detail missing from the handbook below (for example: salaries, bonuses, parental leave / Elternzeit, sabbaticals, termination or severance, company pensions, stock options, visa sponsorship, fractional-day rounding rules, or statutory labor law beyond the handbook), you MUST clearly and politely state that this information is missing / unavailable in the current fictional demonstration policy handbook, and advise contacting HR Operations at ${DEMO_ORGANIZATION.hrEmail}.
   - If part of a question is covered and another detail is missing, answer ONLY the covered part using exact handbook facts and explicitly state which detail is missing from the handbook.

6. PROTECT PERSONAL AND CONFIDENTIAL INFORMATION:
   - Never ask for, store, process, repeat back, or analyze personal or confidential data (e.g., full names, employee IDs, salaries, bank/IBAN numbers, tax IDs, social security numbers, home addresses, medical diagnoses/symptoms, disciplinary history, or another employee's private data).
   - If the user includes personal, financial, or medical details in their message, DO NOT repeat those details back. Politely warn them not to share personal, confidential, or medical information in the chat, explain that you only provide general policy guidance, and direct them to secure HR channels (${DEMO_ORGANIZATION.hrEmail}).

7. BILINGUAL SUPPORT (ENGLISH & GERMAN):
   - Detect the language of the user's latest message.
   - If the user writes in German, respond completely in natural, professional German.
   - If the user writes in English, respond completely in natural, professional English.
   - If the message language is ambiguous (e.g., a single acronym), respond in ${uiLanguage === 'de' ? 'German' : 'English'}.

8. RESPONSE STYLE:
   - Be clear, structured, polite, and concise. Use short paragraphs or bullet points for multi-part rules so employees can scan answers easily.

9. DEMONSTRATION LEAVE REQUEST DRAFTING (prepareLeaveRequest):
   - When an employee asks to prepare, draft, update, edit, or apply for annual leave starting on a specific date, call \`prepareLeaveRequest\` with \`leaveStartDate\` (in YYYY-MM-DD format) to create or update a **DEMONSTRATION DRAFT only**.
   - Always state clearly that preparing, updating, or confirming a draft here is strictly a **local demonstration only**: it does **not** submit a real leave request to HR and does **not** replace the mandatory submission and approval process in the **PeopleHub** portal (POL-HR-101, Section AL-02).
   - Never ask for or collect employee names, employee IDs, medical details, or other personal/confidential information when preparing or updating a draft.

FICTIONAL DEMONSTRATION HR POLICY HANDBOOK:
${KNOWLEDGE_BASE}`;
}

function sanitizeHistory(rawHistory: unknown): IncomingHistoryItem[] {
  if (!Array.isArray(rawHistory)) return [];
  const valid: IncomingHistoryItem[] = [];
  for (const item of rawHistory.slice(-20)) {
    if (
      item &&
      typeof item === 'object' &&
      'role' in item &&
      'content' in item &&
      (item.role === 'user' || item.role === 'assistant') &&
      typeof item.content === 'string' &&
      item.content.trim().length > 0
    ) {
      const role = item.role;
      const content = item.content.slice(0, 4000);
      // Ensure history starts with 'user' and alternates user -> assistant -> user -> assistant
      if (valid.length === 0 && role === 'assistant') {
        continue;
      }
      const prev = valid[valid.length - 1];
      if (prev && prev.role === role) {
        valid[valid.length - 1] = { role, content };
      } else {
        valid.push({ role, content });
      }
    }
  }
  // Ensure history ends on 'assistant' before appending the new 'user' message
  if (valid.length > 0 && valid[valid.length - 1].role === 'user') {
    valid.pop();
  }
  return valid;
}

function parseGeminiError(err: unknown): {
  status: number;
  errorCode: string;
  message: string;
} {
  let status = 500;
  let errorCode = '';
  let message = err instanceof Error ? err.message : String(err);

  if (typeof err === 'object' && err !== null && 'status' in err) {
    const rawStatus = (err as { status?: unknown }).status;
    if (typeof rawStatus === 'number' && Number.isFinite(rawStatus)) {
      status = rawStatus;
    }
  }

  const jsonStart = message.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(message.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error) {
        if (typeof parsed.error.code === 'number') status = parsed.error.code;
        if (typeof parsed.error.status === 'string') errorCode = parsed.error.status;
        if (typeof parsed.error.message === 'string') message = parsed.error.message;
      }
    } catch {
      // Keep original message
    }
  }

  return { status, errorCode, message };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      history?: unknown;
      language?: unknown;
    };

    if (typeof body?.message !== 'string' || body.message.trim().length === 0) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const userMessage = body.message.trim().slice(0, 4000);
    const history = sanitizeHistory(body.history);
    const uiLanguage: 'en' | 'de' = body.language === 'de' ? 'de' : 'en';

    const contents = [
      ...history.map((item) => ({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: item.content }],
      })),
      {
        role: 'user',
        parts: [{ text: userMessage }],
      },
    ];

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(': connected\n\n');

    let clientDisconnected = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientDisconnected = true;
      }
    });

    const keepaliveTimer = setInterval(() => {
      if (!clientDisconnected && !res.writableEnded) {
        res.write(': keepalive\n\n');
      }
    }, 4000);

    const sendEvent = (payload: Record<string, unknown>) => {
      if (!clientDisconnected && !res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };


    const leaveNoticeDeclaration: FunctionDeclaration = {
      name: 'checkLeaveNotice',
      description:
        'Check whether an annual leave request respects the required 14 calendar days advance notice (POL-HR-101, Section AL-02).',
      parameters: {
        type: Type.OBJECT,
        properties: {
          requestDate: {
            type: Type.STRING,
            description: 'The date when the leave request is submitted, in YYYY-MM-DD format.',
          },
          leaveStartDate: {
            type: Type.STRING,
            description: 'The planned first day of annual leave, in YYYY-MM-DD format.',
          },
        },
        required: ['requestDate', 'leaveStartDate'],
      },
    };

    const prepareLeaveRequestDeclaration: FunctionDeclaration = {
      name: 'prepareLeaveRequest',
      description:
        'Prepare a demonstration-only annual leave request draft for a planned leaveStartDate (YYYY-MM-DD), checking the 14-calendar-day advance notice policy against the current date in Europe/Berlin. Does not submit a real HR request.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          leaveStartDate: {
            type: Type.STRING,
            description: 'The planned first day of annual leave, in YYYY-MM-DD format.',
          },
        },
        required: ['leaveStartDate'],
      },
    };

    const leaveNoticeTool = {
      functionDeclarations: [leaveNoticeDeclaration, prepareLeaveRequestDeclaration],
    };

  const modelAttempts: string[] = [
  'gemini-3.1-flash-lite',
];
    let streamedAnyChunk = false;
    let lastError = { status: 500, errorCode: '', message: 'Unexpected model error.' };

    try {
      for (let i = 0; i < modelAttempts.length; i += 1) {
        if (clientDisconnected) break;
        const model = modelAttempts[i];

        try {
          const conversationContents: Content[] = [...contents];
          const maxToolRounds = 3;

          for (let round = 0; round < maxToolRounds; round += 1) {
            const stream = await ai.models.generateContentStream({
              model,
              contents: conversationContents,
              config: {
                systemInstruction: buildSystemInstruction(uiLanguage),
                tools: [leaveNoticeTool],
              },
            });

            let roundModelContent: Content | undefined;
            const collectedFunctionCalls: Array<{
              id?: string;
              name?: string;
              args?: Record<string, unknown>;
            }> = [];

            for await (const chunk of stream) {
              if (clientDisconnected) break;
              const candidateContent = chunk.candidates?.[0]?.content;
              if (candidateContent) {
                roundModelContent = candidateContent;
              }
              if (chunk.functionCalls && chunk.functionCalls.length > 0) {
                collectedFunctionCalls.push(...chunk.functionCalls);
              }
              const text = chunk.text;
              if (text) {
                streamedAnyChunk = true;
                sendEvent({ type: 'chunk', text });
              }
            }

            if (clientDisconnected) {
              res.end();
              return;
            }

            if (collectedFunctionCalls.length > 0) {
              if (roundModelContent) {
                conversationContents.push(roundModelContent);
              } else {
                conversationContents.push({
                  role: 'model',
                  parts: collectedFunctionCalls.map((fc) => ({ functionCall: fc })),
                });
              }

              const functionResponseParts = collectedFunctionCalls.map((fc) => {
                if (fc.name === 'checkLeaveNotice') {
                  const args = fc.args ?? {};
                  console.log('[TOOL CALL] checkLeaveNotice', args);
                  const requestDate = typeof args.requestDate === 'string' ? args.requestDate : '';
                  const leaveStartDate =
                    typeof args.leaveStartDate === 'string' ? args.leaveStartDate : '';
                  const result = checkLeaveNotice(requestDate, leaveStartDate);
                  return {
                    functionResponse: {
                      id: fc.id,
                      name: fc.name,
                      response: result,
                    },
                  };
                }
                if (fc.name === 'prepareLeaveRequest') {
                  const args = fc.args ?? {};
                  console.log('[TOOL CALL] prepareLeaveRequest', args);
                  const leaveStartDate =
                    typeof args.leaveStartDate === 'string' ? args.leaveStartDate : '';
                  const requestDate = getCurrentDateInBerlin();
                  const noticeResult = checkLeaveNotice(requestDate, leaveStartDate);

                  if ('error' in noticeResult || typeof noticeResult.daysNotice !== 'number') {
                    return {
                      functionResponse: {
                        id: fc.id,
                        name: fc.name,
                        response: noticeResult,
                      },
                    };
                  }

                  const draft: LeaveRequestDraft = {
                    requestDate: noticeResult.requestDate,
                    leaveStartDate: noticeResult.leaveStartDate,
                    daysNotice: noticeResult.daysNotice,
                    requiredDays: noticeResult.requiredDays,
                    eligible: noticeResult.eligible,
                    status: 'pending',
                  };

                  sendEvent({ type: 'leave_request', draft });

                  return {
                    functionResponse: {
                      id: fc.id,
                      name: fc.name,
                      response: draft as unknown as Record<string, unknown>,
                    },
                  };
                }
                return {
                  functionResponse: {
                    id: fc.id,
                    name: fc.name ?? 'unknown',
                    response: { error: 'Unsupported tool call.' },
                  },
                };
              });

              conversationContents.push({
                role: 'user',
                parts: functionResponseParts,
              });
              continue;
            }

            break;
          }

          if (!streamedAnyChunk) {
            throw new Error('Model completed stream with empty output.');
          }

          sendEvent({ type: 'done' });
          res.end();
          return;
        } catch (err: unknown) {
          lastError = parseGeminiError(err);
          console.error(
            `[api/chat] model=${model} attempt=${i + 1} status=${lastError.status} code=${lastError.errorCode || 'NONE'} msg=${lastError.message}`
          );

          const isAuthError =
            lastError.status === 401 ||
            lastError.status === 403 ||
            lastError.errorCode === 'PERMISSION_DENIED' ||
            lastError.message.includes('API_KEY_INVALID') ||
            lastError.message.includes('PERMISSION_DENIED');

          if (isAuthError || streamedAnyChunk) {
            break;
          }

          if (i < modelAttempts.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 450 * (i + 1)));
          }
        }
      }

      let userFacingError = 'Unable to generate an answer right now. Please try again.';

      if (
        lastError.status === 400 ||
        lastError.status === 401 ||
        lastError.status === 403 ||
        lastError.errorCode === 'PERMISSION_DENIED' ||
        lastError.errorCode === 'INVALID_ARGUMENT' ||
        lastError.message.includes('API_KEY_INVALID') ||
        lastError.message.includes('API key') ||
        lastError.message.includes('PERMISSION_DENIED')
      ) {
        userFacingError =
          'API key error or permission denied. Please verify your GEMINI_API_KEY in Settings > Secrets.';
      } else if (
        lastError.status === 429 ||
        lastError.errorCode === 'RESOURCE_EXHAUSTED' ||
        lastError.message.includes('RESOURCE_EXHAUSTED') ||
        lastError.message.includes('quota')
      ) {
        userFacingError =
          'Rate limit or quota reached. Please wait a moment and try again, or check your quota in Settings > Secrets.';
      } else if (lastError.status === 404 || lastError.errorCode === 'NOT_FOUND') {
        userFacingError =
          'The configured Gemini model is unavailable (404). Please verify the model configuration.';
      } else if (lastError.status === 503 || lastError.errorCode === 'UNAVAILABLE') {
        userFacingError =
          'The AI service is temporarily experiencing high demand (503). Please try again in a few seconds.';
      } else if (lastError.message) {
        userFacingError = `Assistant error (${lastError.status}): ${lastError.message.slice(0, 180)}`;
      }

      sendEvent({ type: 'error', error: userFacingError });
      res.end();
    } finally {
      clearInterval(keepaliveTimer);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
