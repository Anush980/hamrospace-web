import { api, getJson } from './api';
import type { ListingQuestion, PageResult } from '../types';

export interface QuestionPage {
  content: ListingQuestion[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export const QUESTION_MIN = 10;
export const QUESTION_MAX = 1000;

/** Throws a friendly message when the text breaks the 10-1000 character rule. */
export function questionError(text: string): string | null {
  const length = text.trim().length;
  if (length === 0) return 'Please write your question first.';
  if (length < QUESTION_MIN) return `Questions need at least ${QUESTION_MIN} characters.`;
  if (length > QUESTION_MAX) return `Questions can be at most ${QUESTION_MAX} characters.`;
  return null;
}

export const questionsApi = {
  // Public: guests read Q&A without signing in, so this uses the public route.
  list: (listingId: string, page = 0, size = 5) =>
    getJson<QuestionPage>(
      `/api/public/listings/${encodeURIComponent(listingId)}/questions?pageNumber=${page}&pageSize=${size}`,
    ),

  ask: (listingId: string, questionText: string) =>
    api<ListingQuestion>(`/v1/listings/${encodeURIComponent(listingId)}/questions`, {
      method: 'POST',
      body: { questionText },
    }),

  update: (questionId: string, questionText: string) =>
    api<ListingQuestion>(`/v1/questions/${encodeURIComponent(questionId)}`, {
      method: 'PUT',
      body: { questionText },
    }),

  remove: (questionId: string) =>
    api<ListingQuestion>(`/v1/questions/${encodeURIComponent(questionId)}`, { method: 'DELETE' }),

  reply: (questionId: string, replyText: string) =>
    api<ListingQuestion>(`/v1/questions/${encodeURIComponent(questionId)}/reply`, {
      method: 'POST',
      body: { replyText },
    }),
};

/** Admin moderation endpoints (matches the admin panel API). */
export const adminQuestionsApi = {
  list: (query: { listingId?: string; authorId?: string; deleted?: boolean; answered?: boolean; keyword?: string }, page = 0, size = 20) =>
    api<QuestionPage>('/v1/admin/questions', { query: { ...query, pageNumber: page, pageSize: size } }),

  remove: (questionId: string) =>
    api<ListingQuestion>(`/v1/admin/questions/${encodeURIComponent(questionId)}`, { method: 'DELETE' }),

  removeReply: (questionId: string) =>
    api<ListingQuestion>(`/v1/admin/questions/${encodeURIComponent(questionId)}/reply`, { method: 'DELETE' }),
};

export type { PageResult };
