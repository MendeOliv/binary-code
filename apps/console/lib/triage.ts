/**
 * Console-side triage helpers (presentation only).
 *
 * The canonical commercial rules live in `apps/api/src/services/crm-triage.ts`
 * (full report via `pnpm --filter=@binary-code/api crm:report`). This is the
 * smaller mirror used by the console screens so the list is ordered the same
 * way: overdue → untouched → fresh → stalled → scheduled → closed, then
 * classification, then age.
 */

export interface ConsoleLead {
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
  notes: string | null;
  source: string | null;
  diagnosticId: string | null;
  sessionId: string | null;
  requiresHumanReview: boolean | null;
}

export type Bucket = 'overdue' | 'untouched' | 'new' | 'stalled' | 'scheduled' | 'closed';

export const BUCKET_LABEL: Record<Bucket, string> = {
  overdue: 'Em atraso',
  untouched: 'Sem contacto',
  new: 'Novo',
  stalled: 'Sem seguimento',
  scheduled: 'Agendado',
  closed: 'Fechado',
};

const BUCKET_ORDER: Record<Bucket, number> = {
  overdue: 0,
  untouched: 1,
  new: 2,
  stalled: 3,
  scheduled: 4,
  closed: 5,
};

const CLASS_WEIGHT: Record<string, number> = { HOT: 3, WARM: 2, QUALIFIED: 1, LOW: 0 };
const OPEN = ['new', 'contacted', 'consultation', 'proposal'];
const DAY_MS = 24 * 60 * 60 * 1000;

export function isOpenStatus(status: string): boolean {
  return OPEN.includes(status);
}

export function daysSince(iso: string | null | undefined, now: Date = new Date()): number {
  if (!iso) return 0;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return 0;
  return Math.max(0, Math.floor((now.getTime() - t) / DAY_MS));
}

export function bucketOf(lead: ConsoleLead, now: Date = new Date()): Bucket {
  if (!isOpenStatus(lead.status)) return 'closed';
  if (lead.followUpAt && new Date(lead.followUpAt).getTime() <= now.getTime()) return 'overdue';
  if (lead.status === 'new') return daysSince(lead.createdAt, now) >= 1 ? 'untouched' : 'new';
  return lead.followUpAt ? 'scheduled' : 'stalled';
}

export function sortForWork(leads: ConsoleLead[], now: Date = new Date()): ConsoleLead[] {
  return [...leads].sort((a, b) => {
    const bucketDiff = BUCKET_ORDER[bucketOf(a, now)] - BUCKET_ORDER[bucketOf(b, now)];
    if (bucketDiff !== 0) return bucketDiff;
    const classDiff =
      (CLASS_WEIGHT[(b.classification || '').toUpperCase()] ?? 0) -
      (CLASS_WEIGHT[(a.classification || '').toUpperCase()] ?? 0);
    if (classDiff !== 0) return classDiff;
    const ageDiff = daysSince(b.createdAt, now) - daysSince(a.createdAt, now);
    if (ageDiff !== 0) return ageDiff;
    return (b.score ?? 0) - (a.score ?? 0);
  });
}

export interface Summary {
  total: number;
  open: number;
  closed: number;
  hotUntouched: number;
  overdue: number;
  noOwner: number;
  pipelineValue: number;
  byStatus: Record<string, number>;
  byBucket: Record<Bucket, number>;
}

export function summarize(leads: ConsoleLead[], now: Date = new Date()): Summary {
  const byStatus: Record<string, number> = {};
  const byBucket: Record<Bucket, number> = {
    overdue: 0,
    untouched: 0,
    new: 0,
    stalled: 0,
    scheduled: 0,
    closed: 0,
  };

  let open = 0;
  let hotUntouched = 0;
  let noOwner = 0;
  let pipelineValue = 0;

  for (const lead of leads) {
    const bucket = bucketOf(lead, now);
    byBucket[bucket] += 1;
    byStatus[lead.status] = (byStatus[lead.status] ?? 0) + 1;
    if (bucket === 'closed') continue;
    open += 1;
    if (bucket === 'untouched' && (lead.classification || '').toUpperCase() === 'HOT') hotUntouched += 1;
    if (!lead.assignedTo) noOwner += 1;
    if (typeof lead.estimatedValue === 'number') pipelineValue += lead.estimatedValue;
  }

  return {
    total: leads.length,
    open,
    closed: leads.length - open,
    hotUntouched,
    overdue: byBucket.overdue,
    noOwner,
    pipelineValue,
    byStatus,
    byBucket,
  };
}

/** Statuses reachable from the current one (mirrors the API's TRANSITIONS). */
export const STATUS_TRANSITIONS: Record<string, string[]> = {
  new: ['contacted', 'won', 'lost'],
  contacted: ['consultation', 'proposal', 'won', 'lost'],
  consultation: ['proposal', 'contacted', 'won', 'lost'],
  proposal: ['won', 'lost', 'consultation'],
  won: [],
  lost: [],
};

export const STATUS_LABEL: Record<string, string> = {
  new: 'Novo',
  contacted: 'Contactado',
  consultation: 'Consulta',
  proposal: 'Proposta',
  won: 'Ganho',
  lost: 'Perdido',
};

export function formatKz(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return `${Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')} Kz`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toISOString().slice(0, 16).replace('T', ' ');
}
