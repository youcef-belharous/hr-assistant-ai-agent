export type Language = 'en' | 'de';

export type PolicyCategory = 'annual_leave' | 'working_hours' | 'sick_leave' | 'privacy_scope';

export interface PolicyRule {
  id: string;
  title: {
    en: string;
    de: string;
  };
  summary: {
    en: string;
    de: string;
  };
  details: {
    en: string[];
    de: string[];
  };
}

export interface PolicySection {
  category: PolicyCategory;
  code: string;
  title: {
    en: string;
    de: string;
  };
  subtitle: {
    en: string;
    de: string;
  };
  effectiveDate: string;
  rules: PolicyRule[];
}

export interface SuggestedQuestion {
  id: string;
  category: PolicyCategory;
  label: {
    en: string;
    de: string;
  };
  prompt: {
    en: string;
    de: string;
  };
}

export const DEMO_ORGANIZATION = {
  name: 'Nordstern Tech GmbH',
  handbookVersion: 'Demonstration Handbook 2026',
  hrEmail: 'hr-support@nordstern-demo.example',
};

export const HR_POLICY_SECTIONS: PolicySection[] = [
  {
    category: 'annual_leave',
    code: 'POL-HR-101',
    title: {
      en: 'Annual Leave Policy',
      de: 'Urlaubsrichtlinie (Jahresurlaub)',
    },
    subtitle: {
      en: 'Fictional Demonstration Data · Entitlement, approval workflow, and carryover rules',
      de: 'Fiktive Demonstrationsdaten · Anspruch, Genehmigungsprozess und Resturlaub',
    },
    effectiveDate: '2026-01-01',
    rules: [
      {
        id: 'AL-01',
        title: {
          en: 'Annual Entitlement & Part-Time Proration',
          de: 'Jahresurlaubsanspruch & Teilzeitberechnung',
        },
        summary: {
          en: 'Full-time employees receive 30 working days of paid annual leave per calendar year (based on a 5-day Monday–Friday workweek; counted in working days, not calendar days).',
          de: 'Vollzeitbeschäftigte erhalten 30 Arbeitstage bezahlten Jahresurlaub pro Kalenderjahr (auf Basis einer 5-Tage-Woche von Montag bis Freitag; gezählt in Arbeitstagen, nicht in Kalendertagen).',
        },
        details: {
          en: [
            'Full-time entitlement is strictly 30 working days per calendar year (Monday–Friday). Weekends do not count against annual leave.',
            'Part-time employees receive a prorated entitlement proportional to their weekly working days: (weekly working days ÷ 5) × 30 working days (e.g., 4 days/week = 24 working days; 3 days/week = 18 working days).',
            'During the 6-month probationary period, annual leave accrues at 1/12 of the annual entitlement per completed month of service (30 ÷ 12 = 2.5 working days/month for full-time).',
            'After completing the 6-month probation period, the full annual entitlement of 30 working days is available.',
          ],
          de: [
            'Der Vollzeitanspruch beträgt verbindlich 30 Arbeitstage pro Kalenderjahr (Montag bis Freitag). Wochenenden werden nicht auf den Urlaub angerechnet.',
            'Teilzeitbeschäftigte erhalten einen anteiligen Urlaubsanspruch entsprechend ihrer wöchentlichen Arbeitstage: (Wochenarbeitstage ÷ 5) × 30 Arbeitstage (z. B. 4 Tage/Woche = 24 Arbeitstage; 3 Tage/Woche = 18 Arbeitstage).',
            'Während der 6-monatigen Probezeit wird pro vollem Beschäftigungsmonat 1/12 des Jahresanspruchs erworben (30 ÷ 12 = 2,5 Arbeitstage/Monat bei Vollzeit).',
            'Nach Ablauf der 6-monatigen Probezeit steht der volle Jahresurlaubsanspruch von 30 Arbeitstagen zur Verfügung.',
          ],
        },
      },
      {
        id: 'AL-02',
        title: {
          en: 'Request Lead Times & Approval',
          de: 'Antragsfristen & Genehmigung',
        },
        summary: {
          en: 'All annual leave requests must be submitted in the internal PeopleHub portal at least 14 calendar days before the planned start date, regardless of duration, and are approved by your direct team lead.',
          de: 'Alle Urlaubsanträge müssen unabhängig von der Dauer mindestens 14 Kalendertage vor dem geplanten Beginn im internen Portal PeopleHub eingereicht werden und werden durch die direkte Führungskraft genehmigt.',
        },
        details: {
          en: [
            'All annual leave requests must be submitted at least 14 calendar days before the planned start date, regardless of the duration of the requested leave (counted in calendar days, including weekends). There are no exceptions for shorter leave durations.',
            'Team leads review and respond to leave requests within 3 working days (Monday–Friday).',
            'Approval depends on team capacity and critical project coverage; no more than 50% of a department may be on planned leave simultaneously.',
          ],
          de: [
            'Alle Urlaubsanträge müssen mindestens 14 Kalendertage vor dem geplanten Urlaubsbeginn eingereicht werden – unabhängig von der Dauer des beantragten Urlaubs (Kalendertage einschließlich Wochenenden). Es gibt keine Ausnahmen für kürzere Urlaubszeiträume.',
            'Führungskräfte prüfen und beantworten Urlaubsanträge innerhalb von 3 Arbeitstagen (Montag bis Freitag).',
            'Die Genehmigung richtet sich nach der Teamkapazität; maximal 50 % einer Abteilung sollten gleichzeitig im geplanten Urlaub sein.',
          ],
        },
      },
      {
        id: 'AL-03',
        title: {
          en: 'Carryover, Public Holidays & Payout Rules',
          de: 'Resturlaub, Feiertage & Auszahlungsverbot',
        },
        summary: {
          en: 'Up to 5 unused working days of leave may be carried over into the next calendar year and must be used by March 31.',
          de: 'Bis zu 5 nicht genutzte Arbeitstage Urlaub können in das nächste Kalenderjahr übertragen werden und müssen bis zum 31. März genommen werden.',
        },
        details: {
          en: [
            'Carried-over days (maximum 5 working days) expire on March 31 unless usage was prevented by documented operational reasons or long-term illness.',
            'Statutory public holidays at the employee’s assigned office location (Berlin or Munich) do not count against annual leave.',
            'December 24 and December 31 are granted as additional paid company non-working days under this demonstration policy.',
            'Unused annual leave cannot be paid out in cash during active employment.',
          ],
          de: [
            'Übertragene Resturlaubstage (maximal 5 Arbeitstage) verfallen am 31. März, sofern sie nicht aus nachweisbaren betrieblichen Gründen oder wegen längerer Krankheit nicht genommen werden konnten.',
            'Gesetzliche Feiertage am jeweiligen Vertragsstandort (Berlin oder München) werden nicht auf den Jahresurlaub angerechnet.',
            'Der 24. Dezember und der 31. Dezember sind gemäß dieser Demonstrationsrichtlinie zusätzlich bezahlte arbeitsfreie Tage.',
            'Eine finanzielle Abgeltung von nicht genommenem Urlaub ist während des laufenden Arbeitsverhältnisses ausgeschlossen.',
          ],
        },
      },
    ],
  },
  {
    category: 'working_hours',
    code: 'POL-HR-102',
    title: {
      en: 'Working Hours & Flexitime Policy',
      de: 'Arbeitszeiten & Gleitzeitrichtlinie',
    },
    subtitle: {
      en: 'Fictional Demonstration Data · Weekly hours, core hours, breaks, hybrid work, and overtime',
      de: 'Fiktive Demonstrationsdaten · Wochenarbeitszeit, Kernzeit, Pausen, Mobiles Arbeiten & Überstunden',
    },
    effectiveDate: '2026-01-01',
    rules: [
      {
        id: 'WH-01',
        title: {
          en: 'Standard Hours, Flexitime & Core Hours',
          de: 'Regelarbeitszeit, Gleitzeit & Kernarbeitszeit',
        },
        summary: {
          en: 'Standard full-time working time is 40 hours per week (8 hours per day, Monday to Friday) within a flexitime window.',
          de: 'Die reguläre Vollzeitarbeitszeit beträgt 40 Stunden pro Woche (8 Stunden täglich, Montag bis Freitag) innerhalb eines Gleitzeitrahmens.',
        },
        details: {
          en: [
            'Flexitime window (Gleitzeitrahmen): Employees may start between 07:00 and 10:00 and finish between 15:30 and 19:30.',
            'Core collaboration hours (Kernarbeitszeit): Monday–Thursday 10:00 to 15:00, and Friday 10:00 to 13:30.',
            'All working hours and breaks must be logged daily in the PeopleHub time-tracking tool.',
          ],
          de: [
            'Gleitzeitrahmen: Arbeitsbeginn flexibel zwischen 07:00 und 10:00 Uhr, Arbeitsende zwischen 15:30 und 19:30 Uhr.',
            'Kernarbeitszeit für Erreichbarkeit und Termine: Montag bis Donnerstag von 10:00 bis 15:00 Uhr, Freitag von 10:00 bis 13:30 Uhr.',
            'Alle Arbeits- und Pausenzeiten müssen täglich im Zeiterfassungssystem PeopleHub dokumentiert werden.',
          ],
        },
      },
      {
        id: 'WH-02',
        title: {
          en: 'Mandatory Breaks & Rest Periods',
          de: 'Pflichtpausen & Ruhezeiten',
        },
        summary: {
          en: 'Unpaid breaks are mandatory after 6 hours of work, and daily working time is capped at 10 hours.',
          de: 'Unbezahlte Ruhepausen sind ab 6 Stunden Arbeitszeit verpflichtend; die tägliche Höchstarbeitszeit beträgt 10 Stunden.',
        },
        details: {
          en: [
            'Shifts between 6 and 9 hours require at least 30 minutes of unpaid break time.',
            'Shifts exceeding 9 hours require at least 45 minutes of total unpaid break time.',
            'Maximum daily working time is strictly 10 hours.',
            'A minimum uninterrupted rest period of 11 hours must be observed between the end of one workday and the start of the next.',
          ],
          de: [
            'Bei einer Arbeitszeit von über 6 bis zu 9 Stunden ist mindestens eine 30-minütige unbezahlte Pause vorgeschrieben.',
            'Bei mehr als 9 Stunden Arbeitszeit beträgt die vorgeschriebene Gesamtpause mindestens 45 Minuten.',
            'Die tägliche Arbeitszeit darf maximal 10 Stunden nicht überschreiten.',
            'Zwischen Arbeitsende und erneutem Arbeitsbeginn muss eine ununterbrochene Ruhezeit von mindestens 11 Stunden liegen.',
          ],
        },
      },
      {
        id: 'WH-03',
        title: {
          en: 'Hybrid Work & Overtime Compensation',
          de: 'Mobiles Arbeiten & Überstundenausgleich',
        },
        summary: {
          en: 'Eligible roles may work remotely up to 2 days per week; approved overtime is compensated via time off in lieu.',
          de: 'Berechtigte Rollen können bis zu 2 Tage pro Woche mobil arbeiten; genehmigte Überstunden werden durch Freizeit ausgeglichen.',
        },
        details: {
          en: [
            'Hybrid model: Up to 2 remote working days per week (40% remote) coordinated with your team lead; at least 3 days per week are spent at the assigned office.',
            'Remote work from outside Germany ("Workation") is not covered by this policy—employees must contact HR Mobility individually.',
            'Overtime above 40 hours/week requires prior written approval from the team lead.',
            'The flexitime account (Gleitzeitkonto) allows up to +20 credit hours or -10 debit hours and must be balanced via time off in lieu (Freizeitausgleich) within 3 months.',
          ],
          de: [
            'Hybrid-Modell: Bis zu 2 Tage pro Woche mobiles Arbeiten (Homeoffice) nach Abstimmung mit der Führungskraft; mindestens 3 Tage pro Woche am jeweiligen Bürostandort.',
            'Mobiles Arbeiten aus dem Ausland („Workation“) ist nicht Bestandteil dieser Richtlinie – hierfür ist eine individuelle Anfrage an HR Mobility erforderlich.',
            'Überstunden über die reguläre Wochenarbeitszeit hinaus bedürfen der vorherigen schriftlichen Genehmigung durch die Führungskraft.',
            'Das Gleitzeitkonto ermöglicht einen Saldo zwischen -10 und +20 Stunden; Plusstunden werden innerhalb von 3 Monaten durch Freizeitausgleich abgebaut.',
          ],
        },
      },
    ],
  },
  {
    category: 'sick_leave',
    code: 'POL-HR-103',
    title: {
      en: 'Sick Leave Policy',
      de: 'Krankmeldungs- & Entgeltfortzahlungsrichtlinie',
    },
    subtitle: {
      en: 'Fictional Demonstration Data · Reporting procedure, medical certificates, and continued pay',
      de: 'Fiktive Demonstrationsdaten · Meldepflicht, Arbeitsunfähigkeitsbescheinigung (AU) & Lohnfortzahlung',
    },
    effectiveDate: '2026-01-01',
    rules: [
      {
        id: 'SL-01',
        title: {
          en: 'Reporting Procedure & Medical Privacy',
          de: 'Krankmeldung & Schutz medizinischer Daten',
        },
        summary: {
          en: 'Notify your manager and log your absence in PeopleHub before 09:30 on your first day of illness—never share a diagnosis.',
          de: 'Informieren Sie Ihre Führungskraft und tragen Sie die Abwesenheit bis 09:30 Uhr am ersten Krankheitstag in PeopleHub ein – nennen Sie keine Diagnose.',
        },
        details: {
          en: [
            'Inform your direct manager via phone, email, or team chat and mark your status as "Sick Leave" in PeopleHub before 09:30 on day 1.',
            'Provide an estimated return date if known, and flag any urgent handovers.',
            'Confidentiality rule: Employees are never required—and are explicitly advised not—to share medical diagnoses or symptoms with managers, colleagues, or this assistant.',
          ],
          de: [
            'Benachrichtigen Sie Ihre direkte Führungskraft bis spätestens 09:30 Uhr am ersten Krankheitstag und erfassen Sie die Abwesenheit in PeopleHub.',
            'Geben Sie nach Möglichkeit die voraussichtliche Dauer an und weisen Sie auf dringende Vertretungsthemen hin.',
            'Datenschutzhinweis: Beschäftigte sind nicht verpflichtet – und werden ausdrücklich gebeten, dies zu unterlassen –, medizinische Diagnosen oder Symptome gegenüber Vorgesetzten oder diesem Assistenten offenzulegen.',
          ],
        },
      },
      {
        id: 'SL-02',
        title: {
          en: 'Medical Certificate (AU / eAU) Thresholds',
          de: 'Vorlage der Arbeitsunfähigkeitsbescheinigung (AU / eAU)',
        },
        summary: {
          en: 'No medical certificate is required for 1–3 calendar days; a certificate is mandatory starting on the 4th calendar day.',
          de: 'Für 1 bis 3 Kalendertage ist kein Attest erforderlich; ab dem 4. Kalendertag ist eine ärztliche Bescheinigung (AU/eAU) vorzulegen.',
        },
        details: {
          en: [
            'Short-term illness (1–3 calendar days): Self-certification in PeopleHub is sufficient unless HR has issued an individual day-1 requirement.',
            'Illness lasting 4 or more calendar days (including weekends): A medical certificate (AU / eAU confirmation) must be submitted via PeopleHub or retrieved electronically by day 4.',
            'If an illness extends beyond the initial certificate date, notify your manager immediately and obtain a follow-up certificate.',
          ],
          de: [
            'Kurzerkrankung (1–3 Kalendertage): Eine Krankmeldung in PeopleHub genügt, sofern keine individuelle Vorlagepflicht ab dem 1. Tag vereinbart wurde.',
            'Ab dem 4. Kalendertag (einschließlich Wochenenden): Eine ärztliche Arbeitsunfähigkeitsbescheinigung (AU / eAU-Meldung) muss bis zum 4. Tag vorliegen.',
            'Bei Verlängerung der Krankheit ist die Führungskraft unverzüglich zu informieren und eine Folgebescheinigung einzureichen.',
          ],
        },
      },
      {
        id: 'SL-03',
        title: {
          en: 'Continued Pay, Illness During Leave & Child Sick Days',
          de: 'Entgeltfortzahlung, Krankheit im Urlaub & Kinderkrankentage',
        },
        summary: {
          en: 'Full base pay continues for up to 6 weeks per illness; illness during annual leave is credited back with a day-1 certificate.',
          de: 'Volle Gehaltsfortzahlung bis zu 6 Wochen je Krankheitsfall; Krankheitstage im Urlaub werden mit Attest ab Tag 1 gutgeschrieben.',
        },
        details: {
          en: [
            'Continued pay: Under this demonstration policy, 100% of base salary is paid for up to 6 weeks (42 calendar days) per illness episode.',
            'Illness during annual leave: If you fall ill while on approved annual leave and provide a medical certificate starting on day 1 of illness, those days are restored to your leave balance.',
            'Child sick days: Employees receive up to 5 paid company days per calendar year to care for a sick child under age 12 (requires a medical certificate from day 1).',
          ],
          de: [
            'Entgeltfortzahlung: Gemäß dieser Demonstrationsrichtlinie wird das Grundgehalt bis zu 6 Wochen (42 Kalendertage) pro Erkrankung zu 100 % fortgezahlt.',
            'Erkrankung im Urlaub: Bei Erkrankung während eines genehmigten Urlaubs werden die Krankheitstage bei Vorlage eines ärztlichen Attests ab dem 1. Krankheitstag wieder dem Urlaubskonto gutgeschrieben.',
            'Kinderkrankentage: Beschäftigte erhalten bis zu 5 bezahlte betriebliche Freistellungstage pro Kalenderjahr zur Betreuung eines erkrankten Kindes unter 12 Jahren (Attest ab Tag 1 erforderlich).',
          ],
        },
      },
    ],
  },
  {
    category: 'privacy_scope',
    code: 'POL-HR-000',
    title: {
      en: 'Privacy, Confidentiality & Assistant Scope',
      de: 'Datenschutz, Vertraulichkeit & Geltungsbereich',
    },
    subtitle: {
      en: 'Fictional Demonstration Data · Data protection rules and out-of-scope topics',
      de: 'Fiktive Demonstrationsdaten · Regeln zum Schutz personenbezogener Daten & Grenzen der Auskunft',
    },
    effectiveDate: '2026-01-01',
    rules: [
      {
        id: 'PS-01',
        title: {
          en: 'Protection of Personal & Confidential Data',
          de: 'Schutz personenbezogener & vertraulicher Daten',
        },
        summary: {
          en: 'Never enter personal identifiers, salary figures, bank details, medical diagnoses, or colleague information into this chat.',
          de: 'Geben Sie niemals persönliche Identifikationsdaten, Gehaltsangaben, Bankdaten, medizinische Diagnosen oder Daten von Kolleginnen und Kollegen in diesen Chat ein.',
        },
        details: {
          en: [
            'The HR Assistant only answers general policy questions based on the fictional Nordstern Tech GmbH handbook.',
            'Individual employee records, medical details, disciplinary matters, and compensation figures are strictly confidential and cannot be viewed, processed, or stored here.',
            'For personal case handling, contact HR Operations directly via secure internal channels (hr-support@nordstern-demo.example).',
          ],
          de: [
            'Der HR-Assistent beantwortet ausschließlich allgemeine Richtlinienfragen auf Basis des fiktiven Handbuchs der Nordstern Tech GmbH.',
            'Individuelle Personalakten, Gesundheitsdaten, Abmahnungen oder Gehaltsinformationen sind streng vertraulich und werden hier weder verarbeitet noch gespeichert.',
            'Für persönliche Anliegen wenden Sie sich bitte direkt über den geschützten internen Kanal an HR Operations (hr-support@nordstern-demo.example).',
          ],
        },
      },
      {
        id: 'PS-02',
        title: {
          en: 'Unavailable Policies & Legal Disclaimer',
          de: 'Nicht verfügbare Richtlinien & Rechtlicher Hinweis',
        },
        summary: {
          en: 'Topics outside Annual Leave, Working Hours, and Sick Leave are unavailable in this demonstration handbook.',
          de: 'Themen außerhalb von Jahresurlaub, Arbeitszeiten und Krankmeldung sind in diesem Demonstrationshandbuch nicht enthalten.',
        },
        details: {
          en: [
            'Topics not covered include: salary bands, bonus structures, parental leave (Elternzeit), sabbaticals, termination/severance, pension plans, visa sponsorship, and binding legal advice.',
            'When information is unavailable, the assistant will clearly state that the policy is not included in the demonstration handbook rather than inventing rules.',
          ],
          de: [
            'Nicht abgedeckte Themen umfassen u. a.: Gehaltsbänder, Bonusregelungen, Elternzeit, Sabbaticals, Kündigungsfristen/Abfindungen, betriebliche Altersvorsorge, Visa-Prozesse sowie verbindliche Rechtsberatung.',
            'Fehlende Informationen werden klar als nicht im Demonstrationshandbuch verfügbar benannt, ohne Richtlinien oder Gesetze zu erfinden.',
          ],
        },
      },
    ],
  },
];

export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'sq-leave-days',
    category: 'annual_leave',
    label: {
      en: 'Annual leave & carryover',
      de: 'Jahresurlaub & Resturlaub',
    },
    prompt: {
      en: 'How many annual leave days do full-time employees get, and how many unused days can be carried over?',
      de: 'Wie viele Urlaubstage erhalten Vollzeitbeschäftigte und wie viele Resturlaubstage dürfen übertragen werden?',
    },
  },
  {
    id: 'sq-hours-flex',
    category: 'working_hours',
    label: {
      en: 'Core hours & hybrid work',
      de: 'Kernzeit & Mobiles Arbeiten',
    },
    prompt: {
      en: 'What are the core working hours, break rules, and how many remote work days are allowed per week?',
      de: 'Wie sind die Kernarbeitszeiten, Pausenregelungen und wie viele Tage mobiles Arbeiten sind pro Woche erlaubt?',
    },
  },
  {
    id: 'sq-sick-au',
    category: 'sick_leave',
    label: {
      en: 'Sick leave & medical note',
      de: 'Krankmeldung & Attestpflicht',
    },
    prompt: {
      en: 'When do I need to submit a medical certificate (AU), and what happens if I get sick during annual leave?',
      de: 'Ab wann benötige ich eine ärztliche Bescheinigung (AU) und was passiert, wenn ich im Urlaub krank werde?',
    },
  },
  {
    id: 'sq-scope-check',
    category: 'privacy_scope',
    label: {
      en: 'Out-of-scope policy check',
      de: 'Nicht enthaltene Richtlinie testen',
    },
    prompt: {
      en: 'What is our company policy on parental leave bonuses and severance pay?',
      de: 'Welche Unternehmensregelung gilt für Elternzeit-Boni und Abfindungen bei Kündigung?',
    },
  },
];

export const UI_COPY = {
  en: {
    brandTitle: 'HR Assistant – Employee Support',
    navAssistant: 'Chat Assistant',
    navHandbook: 'Policy Handbook',
    resetConversation: 'Reset conversation',
    newConversation: 'New conversation',
    historyHeading: 'Conversation history',
    historyEmpty: 'No previous conversations yet. Ask a question to begin.',
    deleteConversation: 'Delete conversation',
    languageLabel: 'Language',
    demoNoticeTitle: 'Fictional Demonstration Data',
    demoNoticeBody:
      'All policies referenced by this assistant belong to Nordstern Tech GmbH (fictional demonstration data) and do not constitute legal advice.',
    privacyNotice:
      'Privacy protection: Please do not enter personal identifiers, salary details, or medical diagnoses.',
    emptyTitle: 'How can I help with HR policies today?',
    emptySubtitle:
      'Ask in English or German about annual leave, working hours, or sick leave based on the fictional Nordstern Tech GmbH policy handbook.',
    suggestedTitle: 'Suggested questions',
    inputPlaceholder: 'Ask a question about annual leave, working hours, or sick leave...',
    inputHint: 'Press Enter to send · Shift+Enter for new line',
    sendButton: 'Send',
    stopButton: 'Stop',
    thinkingLabel: 'Checking policy handbook...',
    copyReply: 'Copy response',
    copiedReply: 'Copied',
    youLabel: 'You',
    assistantLabel: 'HR Assistant',
    messagesCount: (n: number) => `${n} ${n === 1 ? 'message' : 'messages'}`,
    untitledConversation: 'New HR inquiry',
    openMenu: 'Open conversation menu',
    closeMenu: 'Close conversation menu',
    handbookTitle: 'Fictional HR Policy Handbook',
    handbookSubtitle:
      'Demonstration knowledge base used by HR Assistant – Employee Support. All rules below are fictional demonstration data.',
    filterAll: 'All policies',
    filterAnnualLeave: 'Annual Leave',
    filterWorkingHours: 'Working Hours',
    filterSickLeave: 'Sick Leave',
    filterPrivacyScope: 'Privacy & Scope',
    searchPoliciesPlaceholder: 'Search policy rules...',
    askAboutPolicy: 'Ask assistant about this',
    noSearchMatches: 'No policy rules match your search.',
    effectiveLabel: 'Effective',
    errorPrefix: 'Unable to reach the assistant:',
    retryButton: 'Retry',
  },
  de: {
    brandTitle: 'HR Assistant – Employee Support',
    navAssistant: 'Chat-Assistent',
    navHandbook: 'Richtlinien-Handbuch',
    resetConversation: 'Gespräch zurücksetzen',
    newConversation: 'Neues Gespräch',
    historyHeading: 'Gesprächsverlauf',
    historyEmpty: 'Noch keine gespeicherten Gespräche. Stellen Sie eine Frage, um zu beginnen.',
    deleteConversation: 'Gespräch löschen',
    languageLabel: 'Sprache',
    demoNoticeTitle: 'Fiktive Demonstrationsdaten',
    demoNoticeBody:
      'Alle von diesem Assistenten verwendeten Richtlinien gehören zur Nordstern Tech GmbH (fiktive Demonstrationsdaten) und stellen keine Rechtsberatung dar.',
    privacyNotice:
      'Datenschutzhinweis: Bitte geben Sie keine persönlichen Identifikationsdaten, Gehaltsangaben oder medizinischen Diagnosen ein.',
    emptyTitle: 'Wie kann ich Ihnen bei HR-Richtlinien helfen?',
    emptySubtitle:
      'Stellen Sie Fragen auf Deutsch oder Englisch zu Jahresurlaub, Arbeitszeiten oder Krankmeldung auf Basis des fiktiven Handbuchs der Nordstern Tech GmbH.',
    suggestedTitle: 'Vorgeschlagene Fragen',
    inputPlaceholder: 'Frage zu Jahresurlaub, Arbeitszeiten oder Krankmeldung stellen...',
    inputHint: 'Enter zum Senden · Umschalt+Enter für neue Zeile',
    sendButton: 'Senden',
    stopButton: 'Stopp',
    thinkingLabel: 'Richtlinien werden geprüft...',
    copyReply: 'Antwort kopieren',
    copiedReply: 'Kopiert',
    youLabel: 'Sie',
    assistantLabel: 'HR-Assistent',
    messagesCount: (n: number) => `${n} ${n === 1 ? 'Nachricht' : 'Nachrichten'}`,
    untitledConversation: 'Neue HR-Anfrage',
    openMenu: 'Gesprächsmenü öffnen',
    closeMenu: 'Gesprächsmenü schließen',
    handbookTitle: 'Fiktives HR-Richtlinienhandbuch',
    handbookSubtitle:
      'Demonstrations-Wissensbasis für HR Assistant – Employee Support. Alle dargestellten Regeln sind fiktive Demonstrationsdaten.',
    filterAll: 'Alle Richtlinien',
    filterAnnualLeave: 'Jahresurlaub',
    filterWorkingHours: 'Arbeitszeiten',
    filterSickLeave: 'Krankmeldung',
    filterPrivacyScope: 'Datenschutz & Umfang',
    searchPoliciesPlaceholder: 'Richtlinien durchsuchen...',
    askAboutPolicy: 'Assistent dazu fragen',
    noSearchMatches: 'Keine passenden Richtlinien gefunden.',
    effectiveLabel: 'Gültig ab',
    errorPrefix: 'Verbindung zum Assistenten fehlgeschlagen:',
    retryButton: 'Erneut versuchen',
  },
} as const;

export function buildKnowledgeBaseText(): string {
  const blocks = HR_POLICY_SECTIONS.map((section) => {
    const rulesText = section.rules
      .map((rule) => {
        const enDetails = rule.details.en.map((d) => `    - ${d}`).join('\n');
        const deDetails = rule.details.de.map((d) => `    - ${d}`).join('\n');
        return [
          `  [${rule.id}] ${rule.title.en} / ${rule.title.de}`,
          `  Summary (EN): ${rule.summary.en}`,
          `  Zusammenfassung (DE): ${rule.summary.de}`,
          `  Details (EN):\n${enDetails}`,
          `  Details (DE):\n${deDetails}`,
        ].join('\n');
      })
      .join('\n\n');

    return `=== ${section.code}: ${section.title.en} / ${section.title.de} (Effective ${section.effectiveDate}) ===\n${rulesText}`;
  });

  return `ORGANIZATION: ${DEMO_ORGANIZATION.name} (${DEMO_ORGANIZATION.handbookVersion} — FICTIONAL DEMONSTRATION DATA)\nHR CONTACT: ${DEMO_ORGANIZATION.hrEmail}\n\n${blocks.join('\n\n')}`;
}
