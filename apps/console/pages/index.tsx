import Head from 'next/head';
import Link from 'next/link';
import type { GetServerSideProps } from 'next';
import Shell from '../components/Shell';
import { pageGuard } from '../lib/guard';
import { apiRequest } from '../lib/api';
import {
  BUCKET_LABEL,
  STATUS_LABEL,
  bucketOf,
  daysSince,
  formatKz,
  sortForWork,
  summarize,
  type Bucket,
  type ConsoleLead,
  type Summary,
} from '../lib/triage';

interface IndexProps {
  leads: ConsoleLead[];
  totalCount: number;
  summary: Summary;
  filterStatus: string;
  filterBucket: string;
  error: string | null;
  nowMs: number;
}

export const getServerSideProps: GetServerSideProps<IndexProps> = async (ctx) => {
  const denied = pageGuard(ctx);
  if (denied) return denied;

  const result = await apiRequest<ConsoleLead[]>('/api/leads');
  const leads = result.data ?? [];
  const now = new Date();

  const filterStatus = typeof ctx.query.status === 'string' ? ctx.query.status : '';
  const filterBucket = typeof ctx.query.bucket === 'string' ? ctx.query.bucket : '';

  const filtered = leads.filter((lead) => {
    if (filterStatus && lead.status !== filterStatus) return false;
    if (filterBucket && bucketOf(lead, now) !== filterBucket) return false;
    return true;
  });

  return {
    props: {
      leads: sortForWork(filtered, now),
      totalCount: leads.length,
      summary: summarize(leads, now),
      filterStatus,
      filterBucket,
      error: result.ok ? null : result.error,
      nowMs: now.getTime(),
    },
  };
};

const STATUSES = ['new', 'contacted', 'consultation', 'proposal', 'won', 'lost'];
const BUCKETS: Bucket[] = ['overdue', 'untouched', 'new', 'stalled', 'scheduled', 'closed'];

function hrefWith(status: string, bucket: string): string {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (bucket) params.set('bucket', bucket);
  const qs = params.toString();
  return qs ? `/?${qs}` : '/';
}

function classBadge(classification: string | null): string {
  const value = (classification || '').toUpperCase();
  if (value === 'HOT') return 'badge hot';
  if (value === 'WARM') return 'badge warm';
  if (value === 'QUALIFIED') return 'badge ok';
  return 'badge muted';
}

export default function LeadsPage({
  leads,
  totalCount,
  summary,
  filterStatus,
  filterBucket,
  error,
  nowMs,
}: IndexProps) {
  const now = new Date(nowMs);

  return (
    <>
      <Head>
        <title>Leads — Console Código Binário</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <Shell
        title="Leads"
        subtitle={
          totalCount === leads.length
            ? `${totalCount} registos · ordenados por urgência (atraso → sem contacto → mais antigo)`
            : `${leads.length} de ${totalCount} registos · filtro activo`
        }
      >
        {error ? <div className="alert">API: {error}</div> : null}

        <div className="cards">
          <div className="card">
            <div className="label">Leads</div>
            <div className="value">{summary.total}</div>
          </div>
          <div className="card">
            <div className="label">HOT sem contacto</div>
            <div className={`value ${summary.hotUntouched > 0 ? 'danger' : ''}`}>{summary.hotUntouched}</div>
          </div>
          <div className="card">
            <div className="label">Seguimentos em atraso</div>
            <div className={`value ${summary.overdue > 0 ? 'danger' : ''}`}>{summary.overdue}</div>
          </div>
          <div className="card">
            <div className="label">Sem dono</div>
            <div className={`value ${summary.noOwner > 0 ? 'warn' : ''}`}>{summary.noOwner}</div>
          </div>
          <div className="card">
            <div className="label">Pipeline estimado</div>
            <div className="value accent" style={{ fontSize: 18 }}>
              {formatKz(summary.pipelineValue)}
            </div>
          </div>
        </div>

        <div className="filters" aria-label="Filtrar por estado">
          <Link href={hrefWith('', filterBucket)} className={`chip ${filterStatus === '' ? 'active' : ''}`}>
            Todos os estados
          </Link>
          {STATUSES.map((status) => (
            <Link
              key={status}
              href={hrefWith(status, filterBucket)}
              className={`chip ${filterStatus === status ? 'active' : ''}`}
            >
              {STATUS_LABEL[status] ?? status} ({summary.byStatus[status] ?? 0})
            </Link>
          ))}
        </div>

        <div className="filters" aria-label="Filtrar por triagem">
          <Link href={hrefWith(filterStatus, '')} className={`chip ${filterBucket === '' ? 'active' : ''}`}>
            Toda a triagem
          </Link>
          {BUCKETS.map((bucket) => (
            <Link
              key={bucket}
              href={hrefWith(filterStatus, bucket)}
              className={`chip ${filterBucket === bucket ? 'active' : ''}`}
            >
              {BUCKET_LABEL[bucket]} ({summary.byBucket[bucket]})
            </Link>
          ))}
        </div>

        {leads.length === 0 ? (
          <div className="panel muted">
            {totalCount === 0
              ? 'Ainda não há leads. Assim que o diagnóstico criar o primeiro, aparece aqui.'
              : 'Nenhum lead corresponde a este filtro.'}
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Lead</th>
                <th>Estado</th>
                <th>Classificação</th>
                <th>Dias</th>
                <th>Triagem</th>
                <th>Próxima acção</th>
                <th>Dono</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => {
                const bucket = bucketOf(lead, now);
                return (
                  <tr key={lead.id}>
                    <td>
                      <Link href={`/leads/${lead.id}`}>{lead.name}</Link>
                      <div className="muted">{lead.company || '—'}</div>
                    </td>
                    <td>
                      <span className="badge">{STATUS_LABEL[lead.status] ?? lead.status}</span>
                    </td>
                    <td>
                      {lead.classification ? (
                        <span className={classBadge(lead.classification)}>{lead.classification}</span>
                      ) : (
                        <span className="muted">—</span>
                      )}{' '}
                      <span className="mono muted">{lead.score ?? ''}</span>
                    </td>
                    <td className="mono">{daysSince(lead.createdAt, now)}</td>
                    <td>{BUCKET_LABEL[bucket]}</td>
                    <td>{lead.nextAction || '—'}</td>
                    <td>{lead.assignedTo || '—'}</td>
                    <td className="mono">{formatKz(lead.estimatedValue)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Shell>
    </>
  );
}
