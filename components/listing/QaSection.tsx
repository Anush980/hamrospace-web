'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { MessageCircleQuestion, Pencil, Trash2 } from 'lucide-react';
import { questionError, questionsApi, QUESTION_MIN, QUESTION_MAX } from '@/lib/client/questions';
import { friendlyMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import type { ListingQuestion } from '@/lib/types';
import { useSession } from '../providers/SessionProvider';
import { useToast } from '../ui/Toast';
import { EmptyState, Notice, Skeleton } from '../ui/bits';
import { Button } from '../ui/Button';
import { TextArea } from '../ui/Field';
import { Modal } from '../ui/Modal';

const PAGE_SIZE = 5;

function HostBadge() {
  return (
    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-brand-softink">
      Host
    </span>
  );
}

function QuestionItem({
  q, listingId, isHost, isAuthor, onChanged,
}: {
  q: ListingQuestion;
  listingId: string;
  isHost: boolean;
  isAuthor: boolean;
  onChanged: () => void;
}) {
  const { push } = useToast();
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(q.questionText);
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState(q.replyText ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function saveEdit() {
    const problem = questionError(editText);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    try {
      await questionsApi.update(q.id, editText.trim());
      setEditing(false);
      push('Question updated.', 'success');
      onChanged();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function saveReply() {
    const problem = questionError(replyText);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    try {
      await questionsApi.reply(q.id, replyText.trim());
      setReplying(false);
      push('Reply saved.', 'success');
      onChanged();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function removeQuestion() {
    setBusy(true);
    setError(null);
    try {
      await questionsApi.remove(q.id);
      setConfirmDelete(false);
      push('Question deleted.', 'success');
      onChanged();
    } catch (e) {
      setError(friendlyMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="py-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-muted">
            <span className="text-ink">{q.authorName || 'Guest'}</span> · {formatDate(q.createdAt)}
          </p>

          {editing ? (
            <div className="mt-2">
              <TextArea
                label="Edit your question"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                error={error ?? undefined}
                hint={`${editText.trim().length}/${QUESTION_MAX} characters`}
                maxLength={QUESTION_MAX}
              />
              <div className="mt-2 flex gap-2">
                <Button size="sm" loading={busy} onClick={saveEdit}>Save</Button>
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => { setEditing(false); setEditText(q.questionText); setError(null); }}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-body">{q.questionText}</p>
          )}
        </div>

        {!editing && (isAuthor || isHost) && (
          <div className="flex shrink-0 gap-1">
            {isAuthor && !q.answered && (
              <button type="button" onClick={() => setEditing(true)} aria-label="Edit your question"
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-subtle hover:text-ink">
                <Pencil className="h-4 w-4" aria-hidden />
              </button>
            )}
            {isAuthor && (
              <button type="button" onClick={() => setConfirmDelete(true)} aria-label="Delete your question"
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-subtle hover:text-danger">
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>
        )}
      </div>

      {q.answered && q.replyText && (
        <div className="mt-3 ml-1 rounded-control border border-line bg-surface p-3.5">
          <p className="flex items-center gap-2 text-xs font-semibold text-muted">
            <HostBadge />
            {q.repliedByName || 'Host'} · {formatDate(q.repliedAt)}
          </p>
          <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-body">{q.replyText}</p>
        </div>
      )}

      {isHost && !replying && (
        <button type="button" onClick={() => { setReplying(true); setReplyText(q.replyText ?? ''); }}
          className="mt-3 text-sm font-bold text-accent hover:underline">
          {q.answered ? 'Edit reply' : 'Reply'}
        </button>
      )}

      {isHost && replying && (
        <div className="mt-3">
          <TextArea
            label={q.answered ? 'Edit your reply' : 'Your reply'}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            error={error ?? undefined}
            hint={`${replyText.trim().length}/${QUESTION_MAX} characters (${QUESTION_MIN} minimum)`}
            maxLength={QUESTION_MAX}
          />
          <div className="mt-2 flex gap-2">
            <Button size="sm" loading={busy} onClick={saveReply}>{q.answered ? 'Save reply' : 'Post reply'}</Button>
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => { setReplying(false); setError(null); }}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {error && !editing && !replying && <p className="mt-2 text-[13px] font-medium text-danger">{error}</p>}

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete this question?">
        <div className="p-5">
          <p className="text-sm text-body">
            Your question and any host reply will be removed from the listing. This cannot be undone.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)} disabled={busy}>Keep it</Button>
            <Button variant="danger" loading={busy} onClick={removeQuestion}>Delete question</Button>
          </div>
        </div>
      </Modal>
    </li>
  );
}

export function QaSection({ listingId, hostId }: { listingId: string; hostId?: string | null }) {
  const { user, loading } = useSession();
  const { push } = useToast();
  const [size, setSize] = useState(PAGE_SIZE);
  const [askText, setAskText] = useState('');
  const [askError, setAskError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);

  const q = useQuery({
    queryKey: ['listing-questions', listingId, size],
    queryFn: () => questionsApi.list(listingId, 0, size),
  });

  const items = q.data?.content ?? [];
  const total = q.data?.totalElements ?? 0;
  const isHost = Boolean(user?.userId && hostId && user.userId === hostId);

  async function ask() {
    const problem = questionError(askText);
    if (problem) return setAskError(problem);
    setAsking(true);
    setAskError(null);
    try {
      await questionsApi.ask(listingId, askText.trim());
      setAskText('');
      push('Question posted. The host will be notified.', 'success');
      await q.refetch();
    } catch (e) {
      setAskError(friendlyMessage(e));
    } finally {
      setAsking(false);
    }
  }

  return (
    <section id="qa" aria-labelledby="qa-h" className="scroll-mt-24">
      <h2 id="qa-h" className="text-[22px] font-bold">Questions &amp; answers</h2>

      {q.isError ? (
        <Notice tone="warn" icon={<MessageCircleQuestion className="h-4 w-4" aria-hidden />} className="mt-3">
          We couldn’t load the questions right now.{' '}
          <button type="button" className="font-bold underline" onClick={() => void q.refetch()}>Try again</button>
        </Notice>
      ) : q.isLoading ? (
        <div className="mt-4 space-y-4">
          {[0, 1].map((i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-3">
          <EmptyState icon={<MessageCircleQuestion className="h-6 w-6" aria-hidden />} title="No questions yet. Ask the host anything!" />
        </div>
      ) : (
        <ul className="mt-1 divide-y divide-line">
          {items.map((item) => (
            <QuestionItem
              key={item.id}
              q={item}
              listingId={listingId}
              isHost={isHost}
              isAuthor={Boolean(user?.userId && item.authorId && user.userId === item.authorId)}
              onChanged={() => void q.refetch()}
            />
          ))}
        </ul>
      )}

      {total > items.length && (
        <div className="mt-4">
          <Button variant="secondary" onClick={() => setSize((s) => s + PAGE_SIZE)} loading={q.isFetching}>
            Load more questions
          </Button>
        </div>
      )}

      {!loading && user && !isHost && (
        <div className="mt-6 rounded-card border border-line bg-surface p-4">
          <TextArea
            label="Ask the host a question"
            placeholder="Is the room available from next month?"
            value={askText}
            onChange={(e) => setAskText(e.target.value)}
            error={askError ?? undefined}
            hint={`${askText.trim().length}/${QUESTION_MAX} characters (${QUESTION_MIN} minimum)`}
            maxLength={QUESTION_MAX}
          />
          <div className="mt-2">
            <Button loading={asking} onClick={ask}>Post question</Button>
          </div>
        </div>
      )}

      {!loading && !user && (
        <p className="mt-6 text-sm text-muted">
          <Link href="/login" className="font-bold text-accent hover:underline">Log in</Link> to ask the host a question.
        </p>
      )}
    </section>
  );
}
