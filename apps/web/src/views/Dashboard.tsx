import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { ArrowUpRight, CalendarDays, CheckCircle2, FileEdit, FilePlus2, FileSearch, Files, Sparkles, Upload } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { statLabel } from '../lib/format';
import { useSession } from '../lib/session';
import type { MatterListResponse } from '../lib/types';
import { Badge, Button, Card, EmptyState, ErrorNotice, Input, Select, Spinner } from '../components/ui';

const STEPS = [
  { icon: <FilePlus2 className="size-5" />, title: 'Create', hint: 'Enter party details' },
  { icon: <Upload className="size-5" />, title: 'Upload', hint: 'Photos & PDFs' },
  { icon: <Sparkles className="size-5" />, title: 'AI Extract', hint: 'Claude reads docs' },
  { icon: <FileSearch className="size-5" />, title: 'Review', hint: 'Verify data' },
  { icon: <Files className="size-5" />, title: 'Generate', hint: 'Court-ready docs' },
];

const STATUS_TONE: Record<string, 'slate' | 'amber' | 'green' | 'blue'> = {
  draft: 'slate',
  active: 'blue',
  review: 'amber',
  generated: 'green',
  archived: 'slate',
};

export function Dashboard() {
  const { user } = useSession();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [status, setStatus] = useState('');

  const query = new URLSearchParams({ sort });
  if (search.trim()) query.set('search', search.trim());
  if (status) query.set('status', status);

  const { data, isLoading, error } = useQuery({
    queryKey: ['matters', sort, search, status],
    queryFn: () => api.get<MatterListResponse>(`/matters?${query}`),
  });

  const overview = useQuery({
    queryKey: ['matters', 'studio-overview'],
    queryFn: () => api.get<MatterListResponse>('/matters?sort=newest'),
  });
  const stats = overview.data?.stats;
  const total = stats?.total ?? 0;
  const completed = stats?.complete ?? 0;
  const progress = total ? Math.min(100, Math.round(completed / total * 100)) : 0;
  const surname = user?.full_name.split(' ').pop() ?? '';

  return (
    <div className="studio-dashboard mx-auto max-w-7xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div><p className="studio-eyebrow">BBCM / WORKSPACE</p><h1 className="text-2xl font-bold tracking-tight text-slate-900">Practice overview</h1></div>
        <span className="studio-date"><CalendarDays className="size-4" />{new Intl.DateTimeFormat('en-ZA', {dateStyle:'full'}).format(new Date())}</span>
      </div>
      <Card className="reveal mb-6 overflow-hidden">
        <div className="glass-hero studio-hero px-6 py-10 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">
            BBCM Summons
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">Welcome back, {surname}</h2>
          <p className="mt-1 max-w-lg text-sm text-slate-300">
            Create a new divorce matter to get started with AI-powered document generation.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/matters/new">
              <span className="studio-cta"><FilePlus2 className="size-4" /> New Matter <ArrowUpRight className="size-4" /></span>
            </Link>
            <Link className="studio-hero-link" to="/templates">Browse templates <ArrowUpRight className="size-4" /></Link>
          </div>
        </div>
      </Card>

      <Card className="reveal mb-6 p-6">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-semibold text-slate-900">How it works</h2>
          <span className="text-xs text-slate-500">5 simple steps</span>
        </div>
        <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {STEPS.map((step, index) => (
            <li key={step.title} className="glass-step rounded-xl border border-slate-200 p-4">
              <div className="mb-2 flex items-center gap-2 text-gold-600">
                <span className="grid size-6 place-items-center rounded-full bg-gold-100 text-xs font-bold">
                  {index + 1}
                </span>
                {step.icon}
              </div>
              <p className="text-sm font-semibold text-slate-900">{step.title}</p>
              <p className="text-xs text-slate-500">{step.hint}</p>
            </li>
          ))}
        </ol>
      </Card>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total Matters', singular: 'Total Matter', value: stats?.total ?? 0, icon: <Files className="size-5" />, tone: 'text-slate-600' },
          { label: 'Active', value: stats?.active ?? 0, icon: <FileEdit className="size-5" />, tone: 'text-blue-600' },
          { label: 'In Review', value: stats?.review ?? 0, icon: <FileSearch className="size-5" />, tone: 'text-amber-600' },
          { label: 'Complete', value: stats?.complete ?? 0, icon: <CheckCircle2 className="size-5" />, tone: 'text-emerald-600' },
        ].map((tile) => (
          <Card key={tile.label} className="reveal studio-metric p-4">
            <div className={`mb-2 ${tile.tone}`}>{tile.icon}</div>
            <p className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">{stats ? tile.value : "—"}</p>
            <p className="text-xs text-slate-500">{stats ? statLabel(tile.value, tile.label, tile.singular) : tile.label}</p>
          </Card>
        ))}
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Card className="p-5">
          <p className="studio-eyebrow">MATTER PIPELINE</p>
          <h2 className="mt-2 text-lg font-semibold text-slate-900">Completion overview</h2>
          <div className="my-4 flex items-end justify-between"><span className="text-4xl font-bold text-slate-900">{stats ? progress + '%' : '—'}</span><span className="text-sm text-slate-500">{stats ? completed + ' of ' + total + ' matters' : 'Overview unavailable'}</span></div>
          <div className="studio-track" role="progressbar" aria-label="Matter completion" aria-valuenow={stats ? progress : undefined} aria-valuemin={0} aria-valuemax={100}><div style={{width: progress + '%'}} /></div>
          <p className="mt-3 text-xs text-slate-500">Generated matters as a share of all matters.</p>
        </Card>
        <Card className="p-5">
          <p className="studio-eyebrow">QUICK ACCESS</p>
          <div className="mt-3 grid gap-2">
            <Link className="studio-shortcut" to="/templates/designer"><span>Template designer</span><ArrowUpRight className="size-4" /></Link>
            <Link className="studio-shortcut" to="/settings"><span>Workspace settings</span><ArrowUpRight className="size-4" /></Link>
            <button className="studio-shortcut" onClick={() => { setSearch(''); setStatus('review'); document.getElementById('matter-library')?.scrollIntoView({block:'start'}); }}><span>Review pending matters</span><ArrowUpRight className="size-4" /></button>
          </div>
        </Card>
      </div>
      <div id="matter-library" className="mb-3 scroll-mt-24"><h2 className="text-xl font-bold text-slate-900">Matter library</h2><p className="text-sm text-slate-500">Search and manage your firm's cases.</p></div>
      <Card className="reveal">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, reference…"
            className="max-w-xs"
            aria-label="Search matters"
          />
          <Select value={sort} onChange={(e) => setSort(e.target.value)} className="w-auto" aria-label="Sort">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="name">Name</option>
            <option value="status">Status</option>
          </Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto" aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="review">In Review</option>
            <option value="generated">Generated</option>
            <option value="archived">Archived</option>
          </Select>
          <span className="ml-auto text-sm text-slate-500">
            All Matters ({data?.matters.length ?? 0})
          </span>
        </div>

        {isLoading && <Spinner />}
        {error && (
          <div className="p-4">
            <ErrorNotice message={(error as Error).message} />
          </div>
        )}

        {data && data.matters.length === 0 && (
          <EmptyState
            icon={<Files className="size-10" />}
            title="No matters yet."
            description="Create your first divorce matter to get started."
            action={
              <Link to="/matters/new">
                <Button>Create Matter</Button>
              </Link>
            }
          />
        )}

        {data && data.matters.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {data.matters.map((matter) => (
              <li key={matter.id}>
                <Link
                  to={`/matters/${matter.id}`}
                  className="flex flex-wrap items-center gap-3 px-4 py-3 transition hover:bg-slate-50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">
                      {matter.plaintiff_surname || 'Unnamed'} v {matter.defendant_surname || '—'}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {matter.case_reference || 'No reference'} · {matter.court_name || 'No court'}
                    </p>
                  </div>
                  <Badge tone={STATUS_TONE[matter.status] ?? 'slate'}>{matter.status}</Badge>
                  <span className="w-28 text-right text-xs text-slate-400">
                    {matter.created_at
                      ? formatDistanceToNow(new Date(matter.created_at.replace(' ', 'T') + 'Z'), {
                          addSuffix: true,
                        })
                      : ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
