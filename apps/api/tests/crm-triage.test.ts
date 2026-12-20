import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUCKET_LABELS,
  DAY_MS,
  buildTriage,
  classifyBucket,
  compareTriage,
  daysSince,
  isFollowUpOverdue,
  isOpenStatus,
  renderTriageMarkdown,
  suggestAction,
  summarize,
  type TriageLead,
  type TriageRow,
} from '../src/services/crm-triage';

const NOW = new Date('2026-12-20T12:00:00.000Z');

function lead(overrides: Partial<TriageLead> = {}): TriageLead {
  return {
    id: 'lead-1',
    name: 'Ana Teste',
    email: 'ana@example.com',
    phone: '+244900000000',
    company: 'ACME',
    status: 'new',
    classification: 'HOT',
    priority: 'high',
    score: 85,
    createdAt: '2026-12-01T09:00:00.000Z', // 19 days before NOW
    assignedTo: null,
    nextAction: 'Ligar e qualificar',
    followUpAt: null,
    estimatedValue: null,
    source: 'diagnostic',
    ...overrides,
  };
}

test('isOpenStatus — only the four working statuses are open', () => {
  for (const s of ['new', 'contacted', 'consultation', 'proposal']) {
    assert.equal(isOpenStatus(s), true, s);
  }
  for (const s of ['won', 'lost', 'archived', '']) {
    assert.equal(isOpenStatus(s), false, s);
  }
});

test('daysSince — whole days, never negative, invalid → 0', () => {
  assert.equal(daysSince('2026-12-19T12:00:00.000Z', NOW), 1);
  assert.equal(daysSince('2026-12-20T11:59:00.000Z', NOW), 0);
  assert.equal(daysSince('2026-12-25T00:00:00.000Z', NOW), 0);
  assert.equal(daysSince(null, NOW), 0);
  assert.equal(daysSince('not-a-date', NOW), 0);
  assert.equal(DAY_MS, 86_400_000);
});

test('isFollowUpOverdue — past is overdue, equal is overdue, future is not', () => {
  assert.equal(isFollowUpOverdue('2026-12-15T08:00:00.000Z', NOW), true);
  assert.equal(isFollowUpOverdue(NOW.toISOString(), NOW), true);
  assert.equal(isFollowUpOverdue('2026-12-25T08:00:00.000Z', NOW), false);
  assert.equal(isFollowUpOverdue(null, NOW), false);
});

test('classifyBucket — closed statuses leave the call list', () => {
  assert.equal(classifyBucket(lead({ status: 'won' }), NOW), 'closed');
  assert.equal(classifyBucket(lead({ status: 'lost' }), NOW), 'closed');
});

test('classifyBucket — new lead: untouched after 1 day, new while fresh', () => {
  assert.equal(classifyBucket(lead({ createdAt: '2026-12-01T09:00:00.000Z' }), NOW), 'untouched');
  assert.equal(classifyBucket(lead({ createdAt: '2026-12-19T12:00:00.000Z' }), NOW), 'untouched'); // exactly 1 day
  assert.equal(classifyBucket(lead({ createdAt: '2026-12-20T06:00:00.000Z' }), NOW), 'new');
  assert.equal(classifyBucket(lead({ createdAt: '2026-12-20T11:59:00.000Z' }), NOW), 'new');
});

test('classifyBucket — overdue wins over status; stalled vs scheduled', () => {
  assert.equal(
    classifyBucket(lead({ status: 'contacted', followUpAt: '2026-12-10T08:00:00.000Z' }), NOW),
    'overdue'
  );
  assert.equal(
    classifyBucket(lead({ status: 'proposal', followUpAt: '2026-12-10T08:00:00.000Z' }), NOW),
    'overdue'
  );
  assert.equal(classifyBucket(lead({ status: 'contacted', followUpAt: null }), NOW), 'stalled');
  assert.equal(
    classifyBucket(lead({ status: 'contacted', followUpAt: '2026-12-24T08:00:00.000Z' }), NOW),
    'scheduled'
  );
});

test('suggestAction — overdue states how late it is', () => {
  const l = lead({ status: 'contacted', followUpAt: '2026-12-15T12:00:00.000Z', nextAction: 'Enviar proposta' });
  const action = suggestAction(l, 'overdue', NOW);
  assert.match(action, /Enviar proposta/);
  assert.match(action, /5 d/);
});

test('suggestAction — untouched without nextAction asks for first contact', () => {
  assert.equal(
    suggestAction(lead({ nextAction: null }), 'untouched', NOW),
    'Primeiro contacto — ligar e qualificar'
  );
  assert.equal(
    suggestAction(lead({ nextAction: 'Agendar consulta' }), 'untouched', NOW),
    'Primeiro contacto: Agendar consulta'
  );
  assert.equal(suggestAction(lead({ status: 'won' }), 'closed', NOW), '—');
});

test('compareTriage — bucket first, then classification, then age, then score', () => {
  const rows = (list: Array<Partial<TriageLead>>): TriageRow[] =>
    buildTriage(list.map((o) => lead(o)), NOW);

  const overdue = lead({ id: 'overdue', status: 'contacted', classification: 'LOW', followUpAt: '2026-12-10T08:00:00.000Z' });
  const untouchedHot = lead({ id: 'hot', createdAt: '2026-12-01T09:00:00.000Z' });
  const untouchedWarm = lead({ id: 'warm', classification: 'WARM', createdAt: '2026-12-01T09:00:00.000Z' });
  const untouchedOld = lead({ id: 'old', classification: 'WARM', createdAt: '2026-11-20T09:00:00.000Z' });
  const scheduled = lead({ id: 'sched', status: 'contacted', followUpAt: '2026-12-24T08:00:00.000Z' });
  const closed = lead({ id: 'won', status: 'won' });

  const result = rows([closed, scheduled, untouchedWarm, untouchedHot, overdue, untouchedOld]);
  assert.deepEqual(
    result.map((r) => r.lead.id),
    ['overdue', 'hot', 'old', 'warm', 'sched', 'won']
  );

  // explicit comparator sanity
  assert.ok(compareTriage(result[0], result[1]) < 0);
  assert.ok(compareTriage(result[4], result[5]) < 0);
});

test('buildTriage — does not mutate the input array or lead objects', () => {
  const leads = [lead({ id: 'b', createdAt: '2026-12-19T12:00:00.000Z' }), lead({ id: 'a' })];
  const snapshot = JSON.stringify(leads);
  const before = leads.map((l) => l.id);
  buildTriage(leads, NOW);
  assert.equal(JSON.stringify(leads), snapshot);
  assert.deepEqual(leads.map((l) => l.id), before);
});

test('summarize — counts every dimension from real-shaped data', () => {
  const leads: TriageLead[] = [
    lead({ id: 'A' }), // new HOT, 19 days → untouched, no owner
    lead({ id: 'B', classification: 'WARM', createdAt: '2026-12-20T06:00:00.000Z', nextAction: null }), // fresh new
    lead({ id: 'C', status: 'contacted', classification: 'WARM', followUpAt: '2026-12-15T12:00:00.000Z', assignedTo: 'Mendes' }), // overdue
    lead({
      id: 'D',
      status: 'proposal',
      classification: 'HOT',
      followUpAt: '2026-12-24T08:00:00.000Z',
      assignedTo: 'Mendes',
      nextAction: null,
      estimatedValue: 1_200_000,
    }), // scheduled
    lead({ id: 'E', status: 'won' }), // closed
    lead({ id: 'F', classification: null, source: 'academy', nextAction: null }), // academy pending
  ];

  const s = summarize(leads, NOW);
  assert.equal(s.total, 6);
  assert.equal(s.open, 5);
  assert.equal(s.closed, 1);
  assert.equal(s.hotOpen, 2); // A and D
  assert.equal(s.hotUntouched, 1); // A
  assert.equal(s.overdue, 1);
  assert.equal(s.noOwner, 3); // A, B, F
  assert.equal(s.noNextStep, 3); // B, D, F
  assert.equal(s.buckets.overdue, 1);
  assert.equal(s.buckets.untouched, 2); // A, F
  assert.equal(s.buckets.new, 1); // B
  assert.equal(s.buckets.scheduled, 1); // D
  assert.equal(s.buckets.stalled, 0);
  assert.equal(s.buckets.closed, 1);
  assert.equal(s.pipelineValue, 1_200_000);
  assert.equal(s.oldestUntouchedDays, 19);
  assert.equal(s.academyPending, 1);
  assert.deepEqual(s.byStatus, { new: 3, contacted: 1, proposal: 1, won: 1 });
  assert.equal(s.byClassification.HOT, 3);
  assert.equal(s.byClassification.sem_classificacao, 1);
  assert.equal(s.bySource.academy, 1);
});

test('summarize — empty list is all zeros (no NaN, no crash)', () => {
  const s = summarize([], NOW);
  assert.equal(s.total, 0);
  assert.equal(s.open, 0);
  assert.equal(s.hotOpen, 0);
  assert.equal(s.pipelineValue, 0);
  assert.equal(s.oldestUntouchedDays, 0);
  assert.equal(s.buckets.overdue, 0);
});

test('renderTriageMarkdown — table covers every lead, hides contacts by default', () => {
  const leads = [lead({ id: 'A', name: 'Ana', company: 'ACME' }), lead({ id: 'B', name: 'Bruno', company: null })];
  const md = renderTriageMarkdown(leads, NOW);

  assert.match(md, /^# Triagem de leads — 2026-12-20/);
  assert.match(md, /\| # \| Lead \| Estado \|/);
  assert.ok(md.includes('Ana (ACME)'));
  assert.ok(md.includes('Bruno'));
  assert.ok(md.includes(BUCKET_LABELS.untouched));
  assert.ok(!md.includes('ana@example.com'), 'email must not leak into the default report');
  assert.ok(!md.includes('+244900000000'));

  const rows = md.split('\n').filter((l) => l.startsWith('| ') && !l.includes('---') && !l.includes('| # |'));
  assert.equal(rows.length, 2, 'one table row per lead');
});

test('renderTriageMarkdown — includeContact adds the contact column', () => {
  const md = renderTriageMarkdown([lead({})], NOW, { includeContact: true });
  assert.ok(md.includes('ana@example.com'));
  assert.ok(md.includes('+244900000000'));
  assert.ok(md.includes('| Contacto |'));
});

test('renderTriageMarkdown — a lead name containing a pipe does not break the table', () => {
  const md = renderTriageMarkdown([lead({ name: 'A|B' })], NOW);
  const dataRows = md.split('\n').filter((l) => l.startsWith('| 1 |'));
  assert.equal(dataRows.length, 1);
  assert.equal(dataRows[0].split('|').length - 2, 9); // exactly 9 columns
});
