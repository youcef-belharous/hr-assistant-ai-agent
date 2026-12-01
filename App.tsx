import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Lightbulb,
  Menu,
  RotateCcw,
  Square,
} from 'lucide-react';
import {
  DEMO_ORGANIZATION,
  SUGGESTED_QUESTIONS,
  UI_COPY,
  type Language,
} from './data/hrPolicies';
import type { Conversation, LeaveRequestDraft, Message } from './types/chat';
import { Sidebar } from './components/Sidebar';
import { ChatMessage } from './components/ChatMessage';
import { PolicyHandbookView } from './components/PolicyHandbookView';

const STORAGE_KEYS = {
  conversations: 'hr_assistant_conversations_v1',
  activeId: 'hr_assistant_active_conv_v1',
  language: 'hr_assistant_lang_v1',
} as const;

type ActiveView = 'chat' | 'handbook';

interface EditingLeaveRequestTarget {
  conversationId: string;
  messageId: string;
  leaveStartDate: string;
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyConversation(language: Language): Conversation {
  const now = new Date().toISOString();
  return {
    id: createId('conv'),
    title: '',
    language,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

function loadInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.language);
    if (saved === 'en' || saved === 'de') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

function loadInitialConversations(fallbackLang: Language): {
  conversations: Conversation[];
  activeId: string;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.conversations);
    const savedActive = localStorage.getItem(STORAGE_KEYS.activeId);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        const valid = parsed.filter(
          (c): c is Conversation =>
            Boolean(c) &&
            typeof c === 'object' &&
            typeof c.id === 'string' &&
            Array.isArray(c.messages)
        );
        if (valid.length > 0) {
          const activeExists = savedActive && valid.some((c) => c.id === savedActive);
          return {
            conversations: valid,
            activeId: activeExists ? savedActive : valid[0].id,
          };
        }
      }
    }
  } catch {
    // Ignore malformed storage
  }
  const initial = createEmptyConversation(fallbackLang);
  return {
    conversations: [initial],
    activeId: initial.id,
  };
}

function deriveTitle(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  return cleaned.length > 52 ? `${cleaned.slice(0, 49)}...` : cleaned;
}

function isValidLeaveRequestDraft(value: unknown): value is LeaveRequestDraft {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.requestDate === 'string' &&
    candidate.requestDate.length > 0 &&
    typeof candidate.leaveStartDate === 'string' &&
    candidate.leaveStartDate.length > 0 &&
    typeof candidate.daysNotice === 'number' &&
    Number.isFinite(candidate.daysNotice) &&
    typeof candidate.requiredDays === 'number' &&
    Number.isFinite(candidate.requiredDays) &&
    typeof candidate.eligible === 'boolean' &&
    (candidate.status === 'pending' ||
      candidate.status === 'confirmed' ||
      candidate.status === 'cancelled')
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>(loadInitialLanguage);
  const [initialState] = useState(() => loadInitialConversations(loadInitialLanguage()));
  const [conversations, setConversations] = useState<Conversation[]>(initialState.conversations);
  const [activeConversationId, setActiveConversationId] = useState<string>(initialState.activeId);
  const [activeView, setActiveView] = useState<ActiveView>('chat');
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [showSuggestionsDrawer, setShowSuggestionsDrawer] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<EditingLeaveRequestTarget | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const copy = UI_COPY[language];
  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? conversations[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(conversations));
      localStorage.setItem(STORAGE_KEYS.activeId, activeConversationId);
    } catch {
      // Ignore storage quota errors
    }
  }, [conversations, activeConversationId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.language, language);
      document.documentElement.lang = language;
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages.length, isStreaming]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [inputValue]);

  const stopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  };

  const handleNewConversation = () => {
    stopStreaming();
    setEditingTarget(null);
    // Reuse an existing empty conversation if the user is already on one
    if (activeConversation && activeConversation.messages.length === 0) {
      setActiveView('chat');
      textareaRef.current?.focus();
      return;
    }
    const fresh = createEmptyConversation(language);
    setConversations((prev) => [fresh, ...prev]);
    setActiveConversationId(fresh.id);
    setActiveView('chat');
    setShowSuggestionsDrawer(false);
    setInputValue('');
    textareaRef.current?.focus();
  };

  const handleResetConversation = () => {
    stopStreaming();
    setEditingTarget(null);
    if (!activeConversation) return;
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversation.id
          ? {
              ...conv,
              title: '',
              messages: [],
              updatedAt: new Date().toISOString(),
            }
          : conv
      )
    );
    setActiveView('chat');
    setShowSuggestionsDrawer(false);
    setInputValue('');
    textareaRef.current?.focus();
  };

  const handleDeleteConversation = (id: string) => {
    if (id === activeConversationId) {
      stopStreaming();
    }
    if (editingTarget?.conversationId === id) {
      setEditingTarget(null);
    }
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (remaining.length === 0) {
        const fresh = createEmptyConversation(language);
        setActiveConversationId(fresh.id);
        return [fresh];
      }
      if (id === activeConversationId) {
        setActiveConversationId(remaining[0].id);
      }
      return remaining;
    });
  };

  const sendMessage = async (
    rawPrompt: string,
    explicitEditTarget: EditingLeaveRequestTarget | null = editingTarget
  ) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed || isStreaming || !activeConversation) return;

    const targetConvId = activeConversation.id;
    const activeEditTarget =
      explicitEditTarget && explicitEditTarget.conversationId === targetConvId
        ? explicitEditTarget
        : null;
    const now = new Date().toISOString();
    const userMsg: Message = {
      id: createId('msg'),
      role: 'user',
      content: trimmed,
      createdAt: now,
    };
    const assistantMsgId = createId('msg');
    const assistantPlaceholder: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      createdAt: now,
    };

    const priorHistory = activeConversation.messages
      .filter((m) => !m.isError && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== targetConvId) return conv;
        return {
          ...conv,
          title: conv.title || deriveTitle(trimmed),
          messages: [...conv.messages, userMsg, assistantPlaceholder],
          updatedAt: now,
        };
      })
    );

    setInputValue('');
    setEditingTarget(null);
    setShowSuggestionsDrawer(false);
    setActiveView('chat');
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const updateAssistantMessage = (updater: (prevText: string) => string, isError = false) => {
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== targetConvId) return conv;
          return {
            ...conv,
            updatedAt: new Date().toISOString(),
            messages: conv.messages.map((m) =>
              m.id === assistantMsgId
                ? { ...m, content: updater(m.content), isError }
                : m
            ),
          };
        })
      );
    };

    const attachLeaveRequestDraft = (draft: LeaveRequestDraft) => {
      const nextDraft: LeaveRequestDraft = {
        ...draft,
        status: 'pending',
      };
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== targetConvId) return conv;
          const editTargetExists =
            activeEditTarget !== null &&
            conv.messages.some((m) => m.id === activeEditTarget.messageId);
          const draftMessageId = editTargetExists
            ? activeEditTarget.messageId
            : assistantMsgId;
          return {
            ...conv,
            updatedAt: new Date().toISOString(),
            messages: conv.messages.map((m) =>
              m.id === draftMessageId
                ? { ...m, leaveRequest: nextDraft }
                : m
            ),
          };
        })
      );
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: priorHistory,
          language,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorMessage = `${response.status} ${response.statusText}`;
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson.error) errorMessage = errJson.error;
        } catch {
          // Use status fallback
        }
        updateAssistantMessage(() => `${copy.errorPrefix} ${errorMessage}`, true);
        setIsStreaming(false);
        return;
      }

      if (!response.body) {
        updateAssistantMessage(
          () => `${copy.errorPrefix} Empty response stream from server.`,
          true
        );
        setIsStreaming(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let receivedContent = false;
      let receivedError = false;

      const processEventChunk = (eventChunk: string) => {
        const lines = eventChunk.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;

          try {
            const payload = JSON.parse(jsonStr) as {
              type?: 'chunk' | 'leave_request' | 'error' | 'done' | string;
              text?: string;
              error?: string;
              draft?: LeaveRequestDraft;
            };

            if (payload.type === 'chunk' && typeof payload.text === 'string') {
              receivedContent = true;
              updateAssistantMessage((prev) => prev + payload.text);
            } else if (payload.type === 'leave_request' && isValidLeaveRequestDraft(payload.draft)) {
              attachLeaveRequestDraft(payload.draft);
            } else if (payload.type === 'error' && payload.error) {
              receivedError = true;
              updateAssistantMessage(() => `${copy.errorPrefix} ${payload.error}`, true);
            }
          } catch {
            // Ignore malformed SSE payload
          }
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          buffer += decoder.decode();
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const eventChunk of events) {
          processEventChunk(eventChunk);
        }
      }

      if (buffer.trim().length > 0) {
        processEventChunk(buffer);
      }

      if (!receivedContent && !receivedError) {
        updateAssistantMessage(
          () => `${copy.errorPrefix} Unable to generate an answer right now. Please try again.`,
          true
        );
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // Keep whatever partial text was received, or remove empty placeholder
        setConversations((prev) =>
          prev.map((conv) => {
            if (conv.id !== targetConvId) return conv;
            return {
              ...conv,
              messages: conv.messages.filter(
                (m) => !(m.id === assistantMsgId && m.content.trim().length === 0)
              ),
            };
          })
        );
      } else {
        const message = err instanceof Error ? err.message : 'Network error';
        updateAssistantMessage(() => `${copy.errorPrefix} ${message}`, true);
      }
    } finally {
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleRetryMessage = (errorMsgIndex: number) => {
    if (isStreaming || !activeConversation) return;
    const msgs = activeConversation.messages;
    const precedingUserMsg = [...msgs.slice(0, errorMsgIndex)]
      .reverse()
      .find((m) => m.role === 'user');
    if (!precedingUserMsg) return;

    const targetConvId = activeConversation.id;
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== targetConvId) return conv;
        return {
          ...conv,
          messages: conv.messages.slice(0, errorMsgIndex - (msgs[errorMsgIndex - 1]?.role === 'user' ? 1 : 0)),
        };
      })
    );
    void sendMessage(precedingUserMsg.content);
  };

  const handleConfirmLeaveRequest = (messageId: string, draft: LeaveRequestDraft) => {
    if (
      !activeConversation ||
      draft.status !== 'pending' ||
      !draft.eligible ||
      draft.daysNotice < draft.requiredDays
    ) {
      return;
    }
    const targetConvId = activeConversation.id;
    const now = new Date().toISOString();

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== targetConvId) return conv;
        return {
          ...conv,
          updatedAt: now,
          messages: conv.messages.map((m) =>
            m.id === messageId && m.leaveRequest
              ? {
                  ...m,
                  leaveRequest: {
                    ...draft,
                    status: 'confirmed',
                  },
                }
              : m
          ),
        };
      })
    );
  };

  const handleEditLeaveRequest = (messageId: string, draft: LeaveRequestDraft) => {
    if (!activeConversation) return;
    const editPrompt =
      language === 'de'
        ? `Ich möchte meinen Urlaubsantrag (aktueller Beginn: ${draft.leaveStartDate}) auf ein neues Startdatum ändern: `
        : `Please update my annual leave request (current start date: ${draft.leaveStartDate}) to a new start date: `;

    setEditingTarget({
      conversationId: activeConversation.id,
      messageId,
      leaveStartDate: draft.leaveStartDate,
    });
    setActiveView('chat');
    setInputValue(editPrompt);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(inputValue);
    }
  };

  const messages = activeConversation?.messages ?? [];
  const isEmptyChat = messages.length === 0;

  return (
    <div className="h-dvh flex flex-col bg-slate-50 text-slate-900 overflow-hidden">
      {/* Top Bar: 3-zone contract */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={copy.openMenu}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate whitespace-nowrap">
            {copy.brandTitle}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium shrink-0">
          <button
            type="button"
            onClick={() => setActiveView('chat')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeView === 'chat'
                ? 'text-slate-900 border-slate-900 font-semibold'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            {copy.navAssistant}
          </button>
          <button
            type="button"
            onClick={() => setActiveView('handbook')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeView === 'handbook'
                ? 'text-slate-900 border-slate-900 font-semibold'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            {copy.navHandbook}
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleResetConversation}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.resetConversation}</span>
            <span className="sm:hidden">Reset</span>
          </button>
        </div>
      </header>

      {/* Mobile view switch bar */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setActiveView('chat')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            activeView === 'chat'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {copy.navAssistant}
        </button>
        <button
          type="button"
          onClick={() => setActiveView('handbook')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            activeView === 'handbook'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {copy.navHandbook}
        </button>
      </div>

      {/* Main Workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          conversations={conversations}
          activeConversationId={activeConversation?.id ?? ''}
          language={language}
          onLanguageChange={setLanguage}
          onSelectConversation={(id) => {
            stopStreaming();
            setEditingTarget(null);
            setActiveConversationId(id);
            setActiveView('chat');
          }}
          onNewConversation={handleNewConversation}
          onDeleteConversation={handleDeleteConversation}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0 bg-slate-50">
          {activeView === 'handbook' ? (
            <PolicyHandbookView
              language={language}
              onAskQuestion={(prompt) => {
                setEditingTarget(null);
                void sendMessage(prompt, null);
              }}
            />
          ) : (
            <>
              {/* Fictional Demonstration Notice Bar */}
              <div className="bg-amber-50/80 border-b border-amber-200/80 px-4 sm:px-6 py-2 text-xs text-amber-950 shrink-0">
                <div className="max-w-3xl mx-auto flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-semibold">{copy.demoNoticeTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-900">{copy.demoNoticeBody}</span>
                </div>
              </div>

              {/* Scrollable Chat Thread */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
                <div className="max-w-3xl mx-auto">
                  {isEmptyChat ? (
                    <div className="py-6 sm:py-12 space-y-8">
                      <div className="space-y-3 max-w-2xl">
                        <div className="text-xs font-medium text-slate-500">
                          {DEMO_ORGANIZATION.name} · {DEMO_ORGANIZATION.handbookVersion}
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                          {copy.emptyTitle}
                        </h1>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                          {copy.emptySubtitle}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <h2 className="text-xs font-semibold text-slate-500">
                          {copy.suggestedTitle}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {SUGGESTED_QUESTIONS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => void sendMessage(item.prompt[language])}
                              className="text-left p-4 bg-white border border-slate-200 hover:border-slate-400 rounded-xl transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                            >
                              <div className="text-xs font-semibold text-sky-900">
                                {item.label[language]}
                              </div>
                              <p className="mt-1.5 text-sm text-slate-700 leading-snug">
                                {item.prompt[language]}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6 pb-4">
                      {messages.map((message, index) => (
                        <ChatMessage
                          key={message.id}
                          message={message}
                          language={language}
                          isStreaming={
                            isStreaming &&
                            index === messages.length - 1 &&
                            message.role === 'assistant'
                          }
                          onRetry={
                            message.isError && index === messages.length - 1
                              ? () => handleRetryMessage(index)
                              : undefined
                          }
                          onConfirmLeaveRequest={(draft) =>
                            handleConfirmLeaveRequest(message.id, draft)
                          }
                          onEditLeaveRequest={(draft) =>
                            handleEditLeaveRequest(message.id, draft)
                          }
                        />
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
              </div>

              {/* Composer Area */}
              <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-3.5 shrink-0">
                <div className="max-w-3xl mx-auto space-y-2.5">
                  {editingTarget && editingTarget.conversationId === activeConversation?.id && (
                    <div className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs bg-slate-100 border border-slate-200 rounded-lg text-slate-700">
                      <span>
                        {language === 'de'
                          ? `Urlaubsantrag wird bearbeitet (aktueller Beginn: ${editingTarget.leaveStartDate})`
                          : `Editing leave request (current start date: ${editingTarget.leaveStartDate})`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTarget(null);
                          setInputValue('');
                        }}
                        className="font-semibold text-slate-900 hover:underline cursor-pointer shrink-0"
                      >
                        {language === 'de' ? 'Abbrechen' : 'Cancel'}
                      </button>
                    </div>
                  )}

                  {!isEmptyChat && showSuggestionsDrawer && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-1">
                      {SUGGESTED_QUESTIONS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setEditingTarget(null);
                            void sendMessage(item.prompt[language], null);
                          }}
                          className="text-left px-3 py-2 text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                        >
                          <span className="font-semibold text-slate-900 block">
                            {item.label[language]}
                          </span>
                          <span className="text-slate-600 line-clamp-1 mt-0.5">
                            {item.prompt[language]}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
                    <div className="flex-1 relative">
                      <textarea
                        ref={textareaRef}
                        rows={1}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={copy.inputPlaceholder}
                        disabled={isStreaming}
                        className="w-full resize-none px-4 py-3 text-sm sm:text-[15px] bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900 disabled:opacity-60 leading-relaxed"
                      />
                    </div>

                    {isStreaming ? (
                      <button
                        type="button"
                        onClick={stopStreaming}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        aria-label={copy.stopButton}
                      >
                        <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                        <span className="hidden sm:inline">{copy.stopButton}</span>
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={!inputValue.trim()}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                        aria-label={copy.sendButton}
                      >
                        <ArrowUp className="w-4 h-4" aria-hidden="true" />
                        <span className="hidden sm:inline">{copy.sendButton}</span>
                      </button>
                    )}
                  </form>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{copy.inputHint}</span>
                    {!isEmptyChat && (
                      <button
                        type="button"
                        onClick={() => setShowSuggestionsDrawer((v) => !v)}
                        className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copy.suggestedTitle}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
