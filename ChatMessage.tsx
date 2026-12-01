import { useState } from 'react';
import { Check, Copy, AlertCircle, RotateCcw } from 'lucide-react';
import type { LeaveRequestDraft, Message } from '../types/chat';
import type { Language } from '../data/hrPolicies';
import { UI_COPY } from '../data/hrPolicies';
import { LeaveRequestCard } from './LeaveRequestCard';

interface ChatMessageProps {
  message: Message;
  language: Language;
  isStreaming?: boolean;
  onRetry?: () => void;
  onConfirmLeaveRequest?: (draft: LeaveRequestDraft) => void;
  onEditLeaveRequest?: (draft: LeaveRequestDraft) => void;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`${match.index}-b`} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`${match.index}-c`}
          className="font-mono text-[0.85em] bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded border border-slate-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function FormattedContent({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;

  const flushList = (keyPrefix: number) => {
    if (!listItems) return;
    if (listItems.ordered) {
      blocks.push(
        <ol key={`ol-${keyPrefix}`} className="list-decimal pl-5 space-y-1.5 my-2 text-slate-700">
          {listItems.items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineFormatting(item)}
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${keyPrefix}`} className="list-disc pl-5 space-y-1.5 my-2 text-slate-700">
          {listItems.items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineFormatting(item)}
            </li>
          ))}
        </ul>
      );
    }
    listItems = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(index);
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      if (listItems && listItems.ordered) flushList(index);
      if (!listItems) listItems = { ordered: false, items: [] };
      listItems.items.push(bulletMatch[1]);
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.*)$/);
    if (orderedMatch) {
      if (listItems && !listItems.ordered) flushList(index);
      if (!listItems) listItems = { ordered: true, items: [] };
      listItems.items.push(orderedMatch[1]);
      return;
    }

    flushList(index);

    const headingMatch = line.match(/^#{1,3}\s+(.*)$/);
    if (headingMatch) {
      blocks.push(
        <h4 key={`h-${index}`} className="font-semibold text-slate-900 mt-3 mb-1 text-[15px]">
          {renderInlineFormatting(headingMatch[1])}
        </h4>
      );
      return;
    }

    blocks.push(
      <p key={`p-${index}`} className="leading-relaxed text-slate-700 my-1.5 first:mt-0 last:mb-0">
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList(lines.length);
  return <div className="text-[15px]">{blocks}</div>;
}

function formatTime(isoString: string, language: Language): string {
  try {
    return new Intl.DateTimeFormat(language === 'de' ? 'de-DE' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export function ChatMessage({
  message,
  language,
  isStreaming,
  onRetry,
  onConfirmLeaveRequest,
  onEditLeaveRequest,
}: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const copy = UI_COPY[language];
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted frames
    }
  };

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-[75%]">
          <div className="flex items-center justify-end gap-2 mb-1.5 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{copy.youLabel}</span>
            <span aria-hidden="true">·</span>
            <time className="font-mono tabular-nums">{formatTime(message.createdAt, language)}</time>
          </div>
          <div className="bg-slate-900 text-white px-4 py-3 rounded-xl rounded-tr-sm text-[15px] leading-relaxed whitespace-pre-wrap break-words">
            {message.content}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="w-full max-w-[92%] sm:max-w-[84%]">
        <div className="flex items-center justify-between gap-4 mb-1.5 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900">{copy.assistantLabel}</span>
            <span aria-hidden="true">·</span>
            <time className="font-mono tabular-nums">{formatTime(message.createdAt, language)}</time>
          </div>
          {!isStreaming && message.content && !message.isError && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 transition-colors py-1 px-1.5 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={copy.copyReply}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span className="text-emerald-700 font-medium">{copy.copiedReply}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.copyReply}</span>
                </>
              )}
            </button>
          )}
        </div>

        <div
          className={`px-4 py-3.5 rounded-xl rounded-tl-sm border ${
            message.isError
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-white border-slate-200 text-slate-800'
          }`}
        >
          {message.isError ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm leading-relaxed">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{message.content}</span>
              </div>
              {onRetry && !isStreaming && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-900 bg-white border border-red-200 hover:bg-red-100 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.retryButton}</span>
                </button>
              )}
            </div>
          ) : message.content ? (
            <>
              <FormattedContent content={message.content} />
              {message.leaveRequest && (
                <div className="mt-4">
                  <LeaveRequestCard
                    draft={message.leaveRequest}
                    language={language}
                    onConfirm={onConfirmLeaveRequest}
                    onEdit={onEditLeaveRequest}
                  />
                </div>
              )}
            </>
          ) : (
            <>
              <div className="text-sm text-slate-500 py-0.5">{copy.thinkingLabel}</div>
              {message.leaveRequest && (
                <div className="mt-4">
                  <LeaveRequestCard
                    draft={message.leaveRequest}
                    language={language}
                    onConfirm={onConfirmLeaveRequest}
                    onEdit={onEditLeaveRequest}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
