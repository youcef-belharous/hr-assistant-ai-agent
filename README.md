# HR Assistant – Employee Support

A bilingual AI-powered HR assistant prototype built with Google Gemini, React, TypeScript, and Node.js.

## Project Overview

HR Assistant is a demonstration application designed to help employees find answers to common HR policy questions and prepare annual leave request drafts.

The application uses a fictional company, Nordstern Tech GmbH, and fictional HR policies. It is an independent learning project exploring practical applications of Generative AI and AI Agents.

## Key Features

- **Bilingual support:** English and German interfaces.
- **HR policy assistance:** Answers questions based on a structured fictional employee handbook.
- **Policy grounding:** Uses policy references and avoids inventing unsupported rules.
- **Tool Calling:** Uses Gemini function calling to execute specific backend functions.
- **Leave notice validation:** Calculates calendar-day notice periods and checks the 14-day requirement.
- **Demonstration leave drafts:** Prepares and updates leave request drafts.
- **Human confirmation:** Requires user confirmation after creating or editing a draft.
- **Input validation:** Rejects invalid calendar dates.
- **Streaming responses:** Uses Server-Sent Events (SSE) to stream responses from the backend.
- **Privacy guidance:** Warns users not to share sensitive personal information.

## Technology Stack

| Area | Technologies |
|---|---|
| AI Model | Google Gemini |
| Frontend | React, TypeScript |
| Backend | Node.js, Express |
| AI Integration | Google GenAI SDK, Function Calling |
| Communication | Server-Sent Events (SSE) |
| Styling | CSS |

## How It Works

1. The user asks an HR-related question.
2. The backend sends the conversation and policy context to Gemini.
3. Gemini generates a response or decides to call an available function.
4. The backend executes the requested function, such as leave notice validation.
5. The result is returned to Gemini and streamed to the frontend.
6. The user can review, edit, and confirm a demonstration-only leave request.

## Project Structure

```text
src/
├── components/
│   ├── ChatMessage.tsx
│   ├── LeaveRequestCard.tsx
│   ├── PolicyHandbookView.tsx
│   └── Sidebar.tsx
├── data/
│   └── hrPolicies.ts
├── types/
│   └── chat.ts
├── App.tsx
├── index.css
└── main.tsx

server.ts
package.json
vite.config.ts
```

## Run Locally

### Prerequisites

- Node.js
- A Google Gemini API key

### Installation

```bash
npm install
```

### Environment Configuration

Create a local `.env.local` file and configure your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Never commit API keys or secret environment files to GitHub.

### Start the Application

```bash
npm run dev
```

## Testing

The prototype has been checked with:

- TypeScript validation using `npx tsc --noEmit`
- Production build using `npm run build`
- Backend SSE tests for eligible and ineligible leave requests
- Invalid calendar date validation
- Leave request editing workflow

## Limitations

- This is a demonstration prototype, not a production HR system.
- All company information and HR policies are fictional.
- Leave requests are not submitted to a real HR platform.
- Confirmation only changes the demonstration application's state.
- No real employee records or sensitive HR data should be entered.

## Future Improvements

- Support for multiple leave requests per conversation.
- More AI tools and automated workflows.
- Expanded testing and error handling.
- Human approval workflows.
- Further security and privacy improvements.

## Author

**Youcef Belharous**

Personal learning project exploring Generative AI, AI Agents, and intelligent process automation.
