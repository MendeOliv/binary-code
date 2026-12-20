/**
 * CRM triage — pure functions, no I/O.
 *
 * The commercial problem this solves: the CRM backend is complete (statuses,
 * transitions, audit trail) but nobody was working the pipeline. 22 leads sat
 * in `new` for weeks. This module turns a lead list into an ordered call list:
 *
 *   bucket     → what kind of attention the lead needs (overdue, untouched…)
 *   action     → the concrete next step to take today
 *   rank       → the order in which a human should work the list
 *
 * It is deterministic and testable so the same rules can be reused later by
 * the CBOS Sales agent (Fase 5) instead of being re-implemented there.
 *
 * No database access here on purpose: `scripts/crm-report.ts` does the I/O.
 */

/** Minimal lead shape needed for triage (matches LeadResponse). */
export interface TriageLead {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  status: string;
  classification: string | null;
  priority: string | null;
  score: number | null;
  createdAt: string;
  assignedTo: string | null;
  nextAction: string | null;
  followUpAt: string | null;
  estimatedValue: number | null;
  source: string | null;
}

/** Statuses that still represent money on the table. */
export const OPEN_LEAD_STATUSES = ['new', 'contacted', 'consultation', 'proposal'] as const;

export type TriageBucket =
  | 'overdue' //   follow-up date in the past
  | 'untouched' // status `new` and older than a day — nobody ever called
  | 'new' //       status `new`, created less than a day ago
  | 'stalled' //   in progress but no follow-up date set
  | 'scheduled' // in progress with a future follow-up date
  | 'closed'; //   won or lost

/** Human labels (pt-PT) used in the report. */
export const BUCKET_LABELS: Record<TriageBucket, string> = {
  overdue: 'Em atraso',
  untouched: 'Sem contacto',
  new: 'Novo',
  stalled: 'Sem seguimento',
  scheduled: 'Agendado',
  closed: 'Fechado',
};

/** Order in which buckets are worked (lower = more urgent). */
const BUCKET_ORDER: Record<TriageBucket, number> = {
  overdue: 0,
  untouched: 1,
  new: 2,
  stalled: 3,
  scheduled: 4,
  closed: 5,
};

const CLASS_WEIGHT: Record<string, number> = { HOT: 3, WARM: 2, QUALIFIED: 1, LOW: 0 };

export const DAY_MS = 24 * 60 * 60 * 1000;

/** A lead `new` for less than this many days is not yet considered abandoned. */
export const UNTOUCHED_AFTER_DAYS = 1;

export function isOpenStatus(status: string): boolean {
  return (OPEN_LEAD_STATUSES as readonly string[]).includes(status);
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Whole days between an ISO date and `now` (never negative). */
export function daysSince(iso: string | null | undefined, now: Date): number {
  const d = parseDate(iso);
  if (!d) return 0;
  return Math.max(0, Math.floor((now.getTime() - d.getTime()) / DAY_MS));
}

export function isFollowUpOverdue(followUpAt: string | null, now: Date): boolean {
  const d = parseDate(followUpAt);
  return Boolean(d && d.getTime() <= now.getTime());
}

/** Which kind of attention the lead needs right now. */
export function classifyBucket(lead: TriageLead, now: Date = new Date()): TriageBucket {
  if (!isOpenStatus(lead.status)) return 'closed';
  if (isFollowUpOverdue(lead.followUpAt, now)) return 'overdue';
  if (lead.status === 'new') {
    return daysSince(lead.createdAt, now) >= UNTOUCHED_AFTER_DAYS ? 'untouched' : 'new';
  }
  return lead.followUpAt ? 'scheduled' : 'stalled';
}

/** Concrete next step for the human working the list. */
export function suggestAction(lead: TriageLead, bucket: TriageBucket, now: Date = new Date()): string {
  switch (bucket) {
    case 'closed':
      return '—';
    case 'overdue': {
      const late = daysSince(lead.followUpAt, now);
      const base = lead.nextAction || 'Retomar contacto';
      return `${base} (em atraso ${late} d)`;
    }
    case 'untouched':
      return lead.nextAction
        ? `Primeiro contacto: ${lead.nextAction}`
        : 'Primeiro contacto — ligar e qualificar';
    case 'new':
      return 'Contactar hoje';
    case 'stalled':
      return 'Definir próximo passo e data de seguimento';
    case 'scheduled': {
      const d = parseDate(lead.followUpAt);
      const when = d ? d.toISOString().slice(0, 10) : '';
      return `Seguimento agendado${when ? ` para ${when}` : ''}`;
    }
  }
}

export interface TriageRow {
  lead: TriageLead;
  bucket: TriageBucket;
  ageDays: number;
  action: string;
}

function classWeight(lead: TriageLead): number {
  return CLASS_WEIGHT[(lead.classification || '').toUpperCase()] ?? 0;
}

/** Sort comparator: most urgent / most valuable / oldest first. */
export function compareTriage(a: TriageRow, b: TriageRow): number {
  const byBucket = BUCKET_ORDER[a.bucket] - BUCKET_ORDER[b.bucket];
  if (byBucket !== 0) return byBucket;
  const byClass = classWeight(b.lead) - classWeight(a.lead);
  if (byClass !== 0) return byClass;
  if (a.ageDays !== b.ageDays) return b.ageDays - a.ageDays;
  return (b.lead.score ?? 0) - (a.lead.score ?? 0);
}

/** Builds the ordered call list. Never mutates the input. */
export function buildTriage(leads: TriageLead[], now: Date = new Date()): TriageRow[] {
  const rows: TriageRow[] = leads.map((lead) => {
    const bucket = classifyBucket(lead, now);
    return {
      lead,
      bucket,
      ageDays: daysSince(lead.createdAt, now),
      action: suggestAction(lead, bucket, now),
    };
  });
  rows.sort(compareTriage);
  return rows;
}

export interface TriageSummary {
  total: number;
  open: number;
  closed: number;
  byStatus: Record<string, number>;
  byClassification: Record<string, number>;
  buckets: Record<TriageBucket, number>;
  bySource: Record<string, number>;
  /** Open leads classified HOT. */
  hotOpen: number;
  /** HOT leads that were never contacted. */
  hotUntouched: number;
  overdue: number;
  /** Open leads with no owner assigned. */
  noOwner: number;
  /** Open leads with no next action recorded. */
  noNextStep: number;
  /** Sum of estimatedValue over open leads (null → 0). */
  pipelineValue: number;
  /** Days since creation of the oldest untouched lead (0 when none). */
  oldestUntouchedDays: number;
  /** Academy requests still open — they arrive without a diagnosis score. */
  academyPending: number;
}

export function summarize(leads: TriageLead[], now: Date = new Date()): TriageSummary {
  const counts = (get: (l: TriageLead) => string | null): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const l of leads) {
      const key = get(l) || 'sem_classificacao';
      out[key] = (out[key] ?? 0) + 1;
    }
    return out;
  };

  const buckets: Record<TriageBucket, number> = {
    overdue: 0,
    untouched: 0,
    new: 0,
    stalled: 0,
    scheduled: 0,
    closed: 0,
  };

  let open = 0;
  let hotOpen = 0;
  let hotUntouched = 0;
  let noOwner = 0;
  let noNextStep = 0;
  let pipelineValue = 0;
  let oldestUntouchedDays = 0;
  let academyPending = 0;

  for (const lead of leads) {
    const bucket = classifyBucket(lead, now);
    buckets[bucket] += 1;
    if (bucket === 'closed') continue;

    open += 1;
    const isHot = (lead.classification || '').toUpperCase() === 'HOT';
    if (isHot) hotOpen += 1;
    if (bucket === 'untouched') {
      if (isHot) hotUntouched += 1;
      oldestUntouchedDays = Math.max(oldestUntouchedDays, daysSince(lead.createdAt, now));
    }
    if (!lead.assignedTo) noOwner += 1;
    if (!lead.nextAction) noNextStep += 1;
    if (typeof lead.estimatedValue === 'number') pipelineValue += lead.estimatedValue;
    if (lead.source === 'academy') academyPending += 1;
  }

  return {
    total: leads.length,
    open,
    closed: leads.length - open,
    byStatus: counts((l) => l.status),
    byClassification: counts((l) => l.classification),
    buckets,
    bySource: counts((l) => l.source),
    hotOpen,
    hotUntouched,
    overdue: buckets.overdue,
    noOwner,
    noNextStep,
    pipelineValue,
    oldestUntouchedDays,
    academyPending,
  };
}

export interface RenderOptions {
  /** Include email/phone columns (PII — only for local/print use). */
  includeContact?: boolean;
}

function cell(value: string | null | undefined): string {
  return (value ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim() || '—';
}

/** Markdown report: summary lines + ordered table. */
export function renderTriageMarkdown(
  leads: TriageLead[],
  now: Date = new Date(),
  options: RenderOptions = {}
): string {
  const rows = buildTriage(leads, now);
  const s = summarize(leads, now);
  const lines: string[] = [];

  lines.push(`# Triagem de leads — ${now.toISOString().slice(0, 10)}`);
  lines.push('');
  lines.push(`Total: **${s.total}** · abertos: **${s.open}** · fechados: **${s.closed}**`);
  lines.push(
    `HOT abertos: **${s.hotOpen}** (sem contacto: **${s.hotUntouched}**) · em atraso: **${s.overdue}** · sem dono: **${s.noOwner}** · sem próximo passo: **${s.noNextStep}**`
  );
  lines.push(
    `Pipeline estimado: **${s.pipelineValue.toLocaleString('pt-PT')} Kz** · lead sem contacto mais antigo: **${s.oldestUntouchedDays} d** · pedidos Academy abertos: **${s.academyPending}**`
  );
  lines.push('');
  lines.push(
    `Buckets — em atraso ${s.buckets.overdue} · sem contacto ${s.buckets.untouched} · novos ${s.buckets.new} · sem seguimento ${s.buckets.stalled} · agendados ${s.buckets.scheduled} · fechados ${s.buckets.closed}`
  );
  lines.push('');

  const header = ['#', 'Lead', 'Estado', 'Classificação', 'Score', 'Dias', 'Triagem', 'Próxima acção', 'Dono'];
  if (options.includeContact) header.push('Contacto');
  lines.push(`| ${header.join(' | ')} |`);
  lines.push(`| ${header.map(() => '---').join(' | ')} |`);

  rows.forEach((row, i) => {
    const l = row.lead;
    const name = l.company ? `${l.name} (${l.company})` : l.name;
    const cls = l.classification ? `${l.classification}` : '—';
    const cols = [
      String(i + 1),
      cell(name),
      cell(l.status),
      cell(cls),
      l.score === null || l.score === undefined ? '—' : String(l.score),
      String(row.ageDays),
      BUCKET_LABELS[row.bucket],
      cell(row.action),
      cell(l.assignedTo),
    ];
    if (options.includeContact) {
      cols.push(cell([l.email, l.phone].filter(Boolean).join(' · ')));
    }
    lines.push(`| ${cols.join(' | ')} |`);
  });

  lines.push('');
  lines.push('_Gerado por `apps/api/src/scripts/crm-report.ts` — regras em `apps/api/src/services/crm-triage.ts`._');
  return lines.join('\n');
}
