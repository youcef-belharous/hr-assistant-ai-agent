import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  DEMO_ORGANIZATION,
  HR_POLICY_SECTIONS,
  UI_COPY,
  type Language,
  type PolicyCategory,
} from '../data/hrPolicies';

interface PolicyHandbookViewProps {
  language: Language;
  onAskQuestion: (prompt: string) => void;
}

export function PolicyHandbookView({ language, onAskQuestion }: PolicyHandbookViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | PolicyCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const copy = UI_COPY[language];

  const categories: Array<{ id: 'all' | PolicyCategory; label: string }> = [
    { id: 'all', label: copy.filterAll },
    { id: 'annual_leave', label: copy.filterAnnualLeave },
    { id: 'working_hours', label: copy.filterWorkingHours },
    { id: 'sick_leave', label: copy.filterSickLeave },
    { id: 'privacy_scope', label: copy.filterPrivacyScope },
  ];

  const filteredSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return HR_POLICY_SECTIONS.filter(
      (section) => selectedCategory === 'all' || section.category === selectedCategory
    )
      .map((section) => {
        if (!query) return section;
        const matchingRules = section.rules.filter((rule) => {
          const haystack = [
            rule.id,
            rule.title[language],
            rule.summary[language],
            ...rule.details[language],
            section.title[language],
            section.code,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(query);
        });
        return { ...section, rules: matchingRules };
      })
      .filter((section) => section.rules.length > 0);
  }, [language, searchQuery, selectedCategory]);

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl px-4 py-3.5">
          <div className="text-xs font-semibold text-amber-900">
            {copy.demoNoticeTitle} · {DEMO_ORGANIZATION.name}
          </div>
          <p className="text-sm text-amber-900/90 mt-1 leading-relaxed">
            {copy.demoNoticeBody}
          </p>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {copy.handbookTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
            {copy.handbookSubtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPoliciesPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-700"
            />
          </div>
        </div>

        {filteredSections.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl bg-white">
            {copy.noSearchMatches}
          </div>
        ) : (
          <div className="space-y-8">
            {filteredSections.map((section) => (
              <section key={section.code} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-700">{section.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {copy.effectiveLabel} <span className="font-mono tabular-nums">{section.effectiveDate}</span>
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
                      {section.title[language]}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">{section.subtitle[language]}</p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                  {section.rules.map((rule) => (
                    <div key={rule.id} className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-xs font-mono text-slate-500 tabular-nums">
                            {rule.id}
                          </div>
                          <h3 className="text-base font-semibold text-slate-900">
                            {rule.title[language]}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onAskQuestion(
                              language === 'de'
                                ? `Bitte erklären Sie die Regel "${rule.title.de}" (${rule.id}) im Detail.`
                                : `Please explain the "${rule.title.en}" rule (${rule.id}) in detail.`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-900 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
                        >
                          <span>{copy.askAboutPolicy}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                        {rule.summary[language]}
                      </p>

                      <ul className="mt-3 space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                        {rule.details[language].map((detail, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
