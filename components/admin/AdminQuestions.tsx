'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { adminQuestionsApi } from '@/lib/client/questions';
import { friendlyMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import type { ListingQuestion } from '@/lib/types';
import { useSession } from '../providers/SessionProvider';
import { useToast } from '../ui/Toast';
import { EmptyState, Notice, Skeleton, Tag } from '../ui/bits';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Select, TextField } from '../ui/Field';

type Pending = { kind: 'question' | 'reply'; q: ListingQuestion } | null;

export function AdminQuestions() {
  const { user, loading } = useSession();
  const { push } = useToast();

  const [listingId, setListingId] = useState('');
  const [deleted, setDeleted] = useState<'any' | 'false' | 'true'>('any');
  const [answered, setAnswered] = useState<'any' | 'true' | 'false'>('any');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [pending, setPending] = useState<Pending>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isAdmin = user?.role === 'ADMIN';

  const q = useQuery({
    queryKey: ['admin-questions', listingId, deleted, answered, keyword, page],
    enabled: isAdmin,
    queryFn: () =>
      adminQuestionsApi.list(
        {
          listingId: listingId.trim() || undefined,
          deleted: deleted === 'any' ? undefined : deleted === 'true',
          answered: answered === 'any' ? undefined : answered === 'true',
          keyword: keyword.trim() || undefined,
        },
        page,
        20,
      ),
    retry: false,
  });

  if (loading) return <Skeleton className="mt-6 h-40 w-full" />;

  if (!user) {
    return (
      <Notice tone="info" className="mt-6">
        <Link href="/login?from=%2Fadmin%2Fquestions" className="font-bold underline">Log in</Link> with an admin account to moderate questions.
      </Notice>
    );
  }

  if (!isAdmin) {
    return <Notice tone="warn" className="mt-6">This page is for admins only.</Notice>;
  }

  const items = q.data?.content ?? [];
  const total = q.data?.totalElements ?? 0;
  const totalPages = q.data?.totalPages ?? 1;

  async function confirmAction() {
    if (!pending) return;
    setBusy(true);
    setActionError(null);
    try {
      if (pending.kind === 'question') await adminQuestionsApi.remove(pending.q.id);
      else await adminQuestionsApi.removeReply(pending.q.id);
      push(pending.kind === 'question' ? 'Question deleted.' : 'Host reply removed.', 'success');
      setPending(null);
      await q.refetch();
    } catch (e) {
      setActionError(friendlyMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <TextField
          label="Listing id"
          placeholder="UUID"
          value={listingId}
          onChange={(e) => { setListingId(e.target.value); setPage(0); }}
        />
        <Select label="Deleted" value={deleted} onChange={(e) => { setDeleted(e.target.value as typeof deleted); setPage(0); }}>
          <option value="any">Any</option>
          <option value="false">Active only</option>
          <option value="true">Deleted only</option>
        </Select>
        <Select label="Answered" value={answered} onChange={(e) => { setAnswered(e.target.value as typeof answered); setPage(0); }}>
          <option value="any">Any</option>
          <option value="true">Answered</option>
          <option value="false">Unanswered</option>
        </Select>
        <TextField
          label="Search text"
          placeholder="question or reply"
          value={keyword}
          onChange={(e) => { setKeyword(e.target.value); setPage(0); }}
        />
      </div>

      {q.isError ? (
        <Notice tone="bad" className="mt-5">
          {friendlyMessage(q.error, 'Could not load questions.')}{' '}
          <button type="button" className="font-bold underline" onClick={() => void q.refetch()}>Try again</button>
        </Notice>
      ) : q.isLoading ? (
        <div className="mt-5 space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : items.length === 0 ? (
        <div className="mt-5"><EmptyState icon={<Trash2 className="h-6 w-6" aria-hidden />} title="No questions match these filters" /></div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="py-2 pr-3 font-bold">Question</th>
                <th className="py-2 pr-3 font-bold">Reply</th>
                <th className="py-2 pr-3 font-bold">State</th>
                <th className="py-2 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-line align-top">
                  <td className="py-3 pr-3">
                    <p className="whitespace-pre-line text-ink">{item.questionText}</p>
                    <p className="mt-1 text-xs text-muted">
                      {item.authorName || 'Guest'} · {formatDate(item.createdAt)}
                      {item.listingId && (
                        <> · <Link href={`/listings/${item.listingId}`} className="font-semibold text-accent hover:underline">{item.listingTitle || 'listing'}</Link></>
                      )}
                    </p>
                  </td>
                  <td className="py-3 pr-3">
                    {item.answered ? (
                      <p className="whitespace-pre-line text-body">{item.replyText}</p>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Tag tone={item.answered ? 'verified' : 'neutral'}>{item.answered ? 'Answered' : 'Open'}</Tag>
                      {item.status === 'DELETED' && <Tag tone="bad">Deleted</Tag>}
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="secondary" disabled={!item.answered} onClick={() => setPending({ kind: 'reply', q: item })}>
                        Remove reply
                      </Button>
                      <Button size="sm" variant="danger" disabled={item.status === 'DELETED'} onClick={() => setPending({ kind: 'question', q: item })}>
                        Delete question
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > 0 && (
        <div className="mt-4 flex items-center gap-3 text-sm text-muted">
          <Button size="sm" variant="secondary" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>Previous</Button>
          <span>Page {page + 1} of {Math.max(1, totalPages)} · {total} questions</span>
          <Button size="sm" variant="secondary" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}

      <Modal
        open={pending !== null}
        onClose={() => { setPending(null); setActionError(null); }}
        title={pending?.kind === 'question' ? 'Delete this question?' : 'Remove the host reply?'}
      >
        <div className="p-5">
          <p className="whitespace-pre-line text-sm text-body">{pending?.q.questionText}</p>
          <p className="mt-3 text-sm text-muted">
            {pending?.kind === 'question'
              ? 'The question and its reply will be hidden from the public listing. It stays in the admin view.'
              : 'Only the host reply is removed; the question stays published and the host can answer again.'}
          </p>
          {actionError && <p className="mt-3 text-[13px] font-medium text-danger">{actionError}</p>}
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => { setPending(null); setActionError(null); }}>Cancel</Button>
            <Button variant="danger" loading={busy} onClick={confirmAction}>
              {pending?.kind === 'question' ? 'Delete question' : 'Remove reply'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
