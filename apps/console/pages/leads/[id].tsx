import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import type { GetServerSideProps } from 'next';
import Shell from '../../components/Shell';
import { pageGuard } from '../../lib/guard';
import { apiRequest } from '../../lib/api';
import {
  BUCKET_LABEL,
  STATUS_LABEL,
  STATUS_TRANSITIONS,
  bucketOf,
  daysSince,
  formatDate,
  formatKz,
  type ConsoleLead,
} from '../../lib/triage';

interface Activity {
  id: string;
  leadId: string;
  type: string;
  description: string | null;
  createdBy: string | null;
  createdAt: string;
}

interface LeadDetailProps {
  lead: ConsoleLead | null;
  activities: Activity[];
  error: string | null;
}

export const getServerSideProps: GetServerSideProps<LeadDetailProps> = async (ctx) => {
  const denied = pageGuard(ctx);
  if (denied) return denied;

  const id = typeof ctx.params?.id === 'string' ? ctx.params.id : '';
  const leadRes = await apiRequest<ConsoleLead>(`/api/leads/${id}`);
  if (leadRes.status === 404) return { notFound: true };
  if (!leadRes.ok || !leadRes.data) {
    return { props: { lead: null, activities: [], error: leadRes.error || 'Erro ao carregar o lead.' } };
  }

  const actRes = await apiRequest<Activity[]>(`/api/leads/${id}/activities`);
  return {
    props: {
      lead: leadRes.data,
      activities: actRes.data ?? [],
      error: actRes.ok ? null : actRes.error,
    },
  };
};

const ACTIVITY_TYPES = ['note', 'call', 'email', 'meeting', 'follow_up', 'diagnostic_review'];

function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data && data.error) || `Erro HTTP ${res.status}`);
  return data;
}

export default function LeadDetailPage({ lead, activities, error }: LeadDetailProps) {
  if (!lead) {
    return (
      <>
        <Head>
          <title>Lead — Console Código Binário</title>
        </Head>
        <Shell title="Lead" subtitle="Não foi possível carregar este registo.">
          <div className="alert">{error || 'Erro desconhecido.'}</div>
          <Link href="/">← Voltar aos leads</Link>
        </Shell>
      </>
    );
  }

  return <LeadDetail lead={lead} activities={activities} error={error} />;
}

interface LeadDetailViewProps {
  lead: ConsoleLead;
  activities: Activity[];
  error: string | null;
}

function LeadDetail({ lead, activities, error }: LeadDetailViewProps) {
  const router = useRouter();
  const [status, setStatus] = useState(lead.status);
  const [assignedTo, setAssignedTo] = useState(lead.assignedTo ?? '');
  const [nextAction, setNextAction] = useState(lead.nextAction ?? '');
  const [followUp, setFollowUp] = useState(toLocalInput(lead.followUpAt));
  const [estimatedValue, setEstimatedValue] = useState(
    lead.estimatedValue === null ? '' : String(lead.estimatedValue)
  );
  const [notes, setNotes] = useState(lead.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [actType, setActType] = useState('call');
  const [actDescription, setActDescription] = useState('');
  const [actBy, setActBy] = useState('');
  const [actSaving, setActSaving] = useState(false);
  const [actMsg, setActMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const allowedNext = STATUS_TRANSITIONS[lead.status] ?? [];
  const now = new Date();
  const bucket = bucketOf(lead, now);

  function buildPatch(): Record<string, unknown> {
    const patch: Record<string, unknown> = {};
    if (status !== lead.status) patch.status = status;
    if (assignedTo.trim() !== (lead.assignedTo ?? '')) patch.assignedTo = assignedTo.trim() || null;
    if (nextAction.trim() !== (lead.nextAction ?? '')) patch.nextAction = nextAction.trim() || null;

    const currentFollowIso = lead.followUpAt ? new Date(lead.followUpAt).toISOString() : null;
    const nextFollowIso = followUp ? new Date(followUp).toISOString() : null;
    if (nextFollowIso !== currentFollowIso) patch.followUpAt = nextFollowIso;

    const value = estimatedValue.trim() === '' ? null : Number(estimatedValue);
    if (value !== null && !Number.isFinite(value)) throw new Error('Valor estimado inválido.');
    if (value !== lead.estimatedValue) patch.estimatedValue = value;

    if (notes.trim() !== (lead.notes ?? '')) patch.notes = notes.trim() || null;
    return patch;
  }

  async function saveLead(event: React.FormEvent) {
    event.preventDefault();
    setSaveMsg(null);
    let patch: Record<string, unknown>;
    try {
      patch = buildPatch();
    } catch (e) {
      setSaveMsg({ kind: 'err', text: e instanceof Error ? e.message : 'Dados inválidos.' });
      return;
    }
    if (Object.keys(patch).length === 0) {
      setSaveMsg({ kind: 'err', text: 'Nada mudou.' });
      return;
    }
    setSaving(true);
    try {
      await postJson(`/api/leads/${lead.id}`, patch);
      setSaveMsg({ kind: 'ok', text: 'Lead actualizado.' });
      await router.replace(router.asPath);
    } catch (e) {
      setSaveMsg({ kind: 'err', text: e instanceof Error ? e.message : 'Falha ao guardar.' });
    } finally {
      setSaving(false);
    }
  }

  async function saveActivity(event: React.FormEvent) {
    event.preventDefault();
    setActMsg(null);
    if (!actDescription.trim()) {
      setActMsg({ kind: 'err', text: 'Descreva a actividade.' });
      return;
    }
    setActSaving(true);
    try {
      await postJson(`/api/leads/${lead.id}/activities`, {
        type: actType,
        description: actDescription.trim(),
        ...(actBy.trim() ? { createdBy: actBy.trim() } : {}),
      });
      setActDescription('');
      setActMsg({ kind: 'ok', text: 'Actividade registada.' });
      await router.replace(router.asPath);
    } catch (e) {
      setActMsg({ kind: 'err', text: e instanceof Error ? e.message : 'Falha ao registar.' });
    } finally {
      setActSaving(false);
    }
  }

  return (
    <>
      <Head>
        <title>{`${lead.name} — Console Código Binário`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <Shell title={lead.name} subtitle={lead.company || 'Sem empresa indicada'}>
        <p style={{ marginTop: -12, marginBottom: 16 }}>
          <Link href="/">← Voltar aos leads</Link>
        </p>

        {error ? <div className="alert">API: {error}</div> : null}

        <div className="cards">
          <div className="card">
            <div className="label">Estado</div>
            <div className="value" style={{ fontSize: 18 }}>
              {STATUS_LABEL[lead.status] ?? lead.status}
            </div>
          </div>
          <div className="card">
            <div className="label">Classificação</div>
            <div className="value" style={{ fontSize: 18 }}>
              {lead.classification ?? '—'} {lead.score !== null ? `· ${lead.score}` : ''}
            </div>
          </div>
          <div className="card">
            <div className="label">Triagem</div>
            <div className="value" style={{ fontSize: 18 }}>
              {BUCKET_LABEL[bucket]}
            </div>
          </div>
          <div className="card">
            <div className="label">Dias desde criação</div>
            <div className="value">{daysSince(lead.createdAt, now)}</div>
          </div>
          <div className="card">
            <div className="label">Valor estimado</div>
            <div className="value accent" style={{ fontSize: 18 }}>
              {formatKz(lead.estimatedValue)}
            </div>
          </div>
        </div>

        <div className="grid-2">
          {/* Lead data */}
          <div className="panel">
            <h2>Dados</h2>
            <dl className="kv">
              <dt>Email</dt>
              <dd>{lead.email ? <a href={`mailto:${lead.email}`}>{lead.email}</a> : '—'}</dd>
              <dt>Telefone</dt>
              <dd>{lead.phone ? <a href={`tel:${lead.phone}`}>{lead.phone}</a> : '—'}</dd>
              <dt>Empresa</dt>
              <dd>{lead.company || '—'}</dd>
              <dt>Origem</dt>
              <dd>{lead.source || '—'}</dd>
              <dt>Prioridade</dt>
              <dd>{lead.priority || '—'}</dd>
              <dt>Revisão humana</dt>
              <dd>{lead.requiresHumanReview ? 'Sim' : 'Não'}</dd>
              <dt>Criado</dt>
              <dd className="mono">{formatDate(lead.createdAt)}</dd>
              <dt>Seguimento</dt>
              <dd className="mono">{lead.followUpAt ? formatDate(lead.followUpAt) : '—'}</dd>
              <dt>Dono</dt>
              <dd>{lead.assignedTo || '—'}</dd>
              <dt>Sessão</dt>
              <dd className="mono" style={{ wordBreak: 'break-all' }}>
                {lead.sessionId || '—'}
              </dd>
              <dt>Diagnóstico</dt>
              <dd className="mono" style={{ wordBreak: 'break-all' }}>
                {lead.diagnosticId || '—'}
              </dd>
            </dl>
            {lead.notes ? (
              <>
                <h2 style={{ marginTop: 16 }}>Notas</h2>
                <p className="muted" style={{ whiteSpace: 'pre-wrap', marginTop: 0 }}>
                  {lead.notes}
                </p>
              </>
            ) : null}
          </div>

          {/* Update form */}
          <div className="panel">
            <h2>Actualizar lead</h2>
            {saveMsg ? <div className={`alert ${saveMsg.kind === 'ok' ? 'ok' : ''}`}>{saveMsg.text}</div> : null}
            <form onSubmit={saveLead}>
              <label>
                Estado
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value={lead.status}>{STATUS_LABEL[lead.status] ?? lead.status} (actual)</option>
                  {allowedNext.map((next) => (
                    <option key={next} value={next}>
                      {STATUS_LABEL[next] ?? next}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid-2">
                <label>
                  Dono (responsável)
                  <input value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} placeholder="Ex.: Mendes" />
                </label>
                <label>
                  Valor estimado (Kz)
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(e.target.value)}
                    placeholder="Ex.: 600000"
                  />
                </label>
              </div>

              <label>
                Próxima acção
                <input
                  value={nextAction}
                  onChange={(e) => setNextAction(e.target.value)}
                  placeholder="Ex.: Ligar e apresentar proposta"
                />
              </label>

              <label>
                Data de seguimento
                <input type="datetime-local" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
              </label>

              <label>
                Notas
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
              </label>

              <button type="submit" className="btn" disabled={saving}>
                {saving ? 'A guardar…' : 'Guardar alterações'}
              </button>
            </form>
          </div>
        </div>

        <div className="panel">
          <h2>Registar actividade</h2>
          {actMsg ? <div className={`alert ${actMsg.kind === 'ok' ? 'ok' : ''}`}>{actMsg.text}</div> : null}
          <form onSubmit={saveActivity}>
            <div className="grid-2">
              <label>
                Tipo
                <select value={actType} onChange={(e) => setActType(e.target.value)}>
                  {ACTIVITY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Registado por (opcional)
                <input value={actBy} onChange={(e) => setActBy(e.target.value)} placeholder="Ex.: Mendes" />
              </label>
            </div>
            <label>
              Descrição
              <textarea
                value={actDescription}
                onChange={(e) => setActDescription(e.target.value)}
                maxLength={1000}
                placeholder="O que aconteceu / o que ficou combinado"
                required
              />
            </label>
            <button type="submit" className="btn" disabled={actSaving}>
              {actSaving ? 'A registar…' : 'Registar'}
            </button>
          </form>
        </div>

        <div className="panel">
          <h2>Histórico ({activities.length})</h2>
          {activities.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Sem actividades registadas.
            </p>
          ) : (
            <ul className="activities">
              {activities.map((activity) => (
                <li key={activity.id}>
                  <div className="meta">
                    {activity.type} · {formatDate(activity.createdAt)}
                    {activity.createdBy ? ` · ${activity.createdBy}` : ''}
                  </div>
                  <div>{activity.description || '—'}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Shell>
    </>
  );
}
