/**
 * CRM triage report — the daily call list.
 *
 * Reads the leads from Supabase and prints the prioritised triage as Markdown.
 * Read-only: it never changes a lead.
 *
 * Usage (from the repo root):
 *   pnpm --filter=@binary-code/api exec tsx src/scripts/crm-report.ts
 *   pnpm --filter=@binary-code/api exec tsx src/scripts/crm-report.ts --contacts
 *   pnpm --filter=@binary-code/api exec tsx src/scripts/crm-report.ts --out ../.. /tmp/leads.md
 *
 * Flags:
 *   --contacts   include email/phone columns (PII — local use only)
 *   --out <path> also write the Markdown to a file
 *   --json       print the summary as JSON instead of the Markdown table
 */

import 'dotenv/config';
import { writeFileSync } from 'node:fs';
import { supabase } from '@db/supabase';
import {
  buildTriage,
  renderTriageMarkdown,
  summarize,
  type TriageLead,
} from '../services/crm-triage';

/** DB row → TriageLead (snake_case → camelCase). */
function toTriageLead(row: Record<string, unknown>): TriageLead {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    email: (row.email as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    company: (row.company as string | null) ?? null,
    status: String(row.status ?? 'new'),
    classification: (row.classification as string | null) ?? null,
    priority: (row.priority as string | null) ?? null,
    score: typeof row.score === 'number' ? row.score : null,
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
    assignedTo: (row.assigned_to as string | null) ?? null,
    nextAction: (row.next_action as string | null) ?? null,
    followUpAt: (row.follow_up_at as string | null) ?? null,
    estimatedValue: row.estimated_value === null || row.estimated_value === undefined
      ? null
      : Number(row.estimated_value),
    source: (row.source as string | null) ?? null,
  };
}

function argValue(flag: string): string | null {
  const i = process.argv.indexOf(flag);
  if (i === -1) return null;
  const next = process.argv[i + 1];
  return next && !next.startsWith('--') ? next : null;
}

async function main(): Promise<void> {
  const { data, error } = await supabase
    .from('leads')
    .select(
      'id,name,email,phone,company,status,classification,priority,score,created_at,assigned_to,next_action,follow_up_at,estimated_value,source'
    )
    .order('created_at', { ascending: true })
    .limit(500);

  if (error) {
    console.error(`[crm-report] Supabase error: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const leads = (data ?? []).map(toTriageLead);
  const now = new Date();

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(summarize(leads, now), null, 2));
    return;
  }

  const markdown = renderTriageMarkdown(leads, now, {
    includeContact: process.argv.includes('--contacts'),
  });

  console.log(markdown);

  const out = argValue('--out');
  if (out) {
    writeFileSync(out, markdown, 'utf8');
    console.error(`[crm-report] written: ${out}`);
  }

  // The call list exists to be worked: print a one-line nudge when it matters.
  const s = summarize(leads, now);
  if (s.overdue > 0 || s.hotUntouched > 0 || s.noOwner > 0) {
    console.error(
      `[crm-report] ATENÇÃO: ${s.hotUntouched} HOT sem contacto · ${s.overdue} em atraso · ${s.noOwner} sem dono.`
    );
  }

  // Sanity: the triage must cover every lead exactly once.
  if (buildTriage(leads, now).length !== leads.length) {
    console.error('[crm-report] internal error: triage length mismatch');
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[crm-report] unexpected failure:', err);
  process.exitCode = 1;
});
