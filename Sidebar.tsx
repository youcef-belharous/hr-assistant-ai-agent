import { MessageSquarePlus, Trash2, ShieldAlert, X } from 'lucide-react';
import type { Conversation } from '../types/chat';
import type { Language } from '../data/hrPolicies';
import { UI_COPY } from '../data/hrPolicies';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

function formatConversationDate(isoString: string, language: Language): string {
  try {
    return new Intl.DateTimeFormat(language === 'de' ? 'de-DE' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export function Sidebar({
  conversations,
  activeConversationId,
  language,
  onLanguageChange,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const copy = UI_COPY[language];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-100/80 border-r border-slate-200 w-[276px]">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            onNewConversation();
            onCloseMobile();
          }}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{copy.newConversation}</span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          aria-label={copy.closeMenu}
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">
          {copy.languageLabel}
        </span>
        <div
          className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg"
          role="group"
          aria-label={copy.languageLabel}
        >
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              language === 'en'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('de')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              language === 'de'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Deutsch
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        <h2 className="px-2 pb-2 text-xs font-semibold text-slate-500">
          {copy.historyHeading}
        </h2>

        {conversations.length === 0 ? (
          <p className="px-2 py-4 text-xs text-slate-500 leading-relaxed">
            {copy.historyEmpty}
          </p>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conv) => {
              const isActive = conv.id === activeConversationId;
              return (
                <li key={conv.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectConversation(conv.id);
                      onCloseMobile();
                    }}
                    className={`w-full text-left px-3 py-2.5 pr-9 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                      isActive
                        ? 'bg-white text-slate-900 border border-slate-200'
                        : 'text-slate-700 hover:bg-slate-200/60 border border-transparent'
                    }`}
                  >
                    <div className="text-sm font-medium truncate">
                      {conv.title || copy.untitledConversation}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
                      <span>{copy.messagesCount(conv.messages.length)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate font-mono">
                        {formatConversationDate(conv.updatedAt, language)}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteConversation(conv.id);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                    aria-label={copy.deleteConversation}
                    title={copy.deleteConversation}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="p-4 border-t border-slate-200 bg-slate-100">
        <div className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>{copy.privacyNotice}</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-full">{sidebarContent}</aside>

      {isOpenMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
