'use client';
import { useEffect, useState } from 'react';
import { t, type Locale } from '@typezilla/shared';
import { removeVoteAction, saveVoteAction } from '../../../lib/actions';

/**
 * In-flight policy lookups, shared across (StrictMode's double) mounts so a
 * page load costs one product-list request, not two.
 */
const inFlightPolicy = new Map<number, Promise<number | null>>();

function productPolicy(productId: number): Promise<number | null> {
  const existing = inFlightPolicy.get(productId);
  if (existing) return existing;
  const request = fetch('/rest/product', { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((body: { data?: { id: number; votesPerUser: number }[] } | null) => {
      const found = body?.data?.find((p) => p.id === productId);
      return found ? found.votesPerUser : null;
    })
    .catch(() => null)
    .finally(() => inFlightPolicy.delete(productId));
  inFlightPolicy.set(productId, request);
  return request;
}

/**
 * Tri-state vote controls (M5 follow-up): the cast form only renders when the
 * product's vote policy is known and enabled. `initialVotesPerUser` is the
 * server-rendered policy; the mount-time product-list lookup revalidates it,
 * so a product list that fails to load (or no longer contains this bug's
 * product) degrades to the voting-unavailable message instead of defaulting
 * to the cast form. `myVote` is the viewer's count from the bug detail
 * response. Removal is idempotent server-side, so it stays offered for
 * existing votes in every state. `locale` selects the translations.
 */
export function VoteControls({
  bugId,
  productId,
  myVote,
  initialVotesPerUser,
  locale,
}: {
  bugId: number;
  productId: number;
  myVote: number;
  initialVotesPerUser: number | null;
  locale: Locale;
}) {
  const [votesPerUser, setVotesPerUser] = useState<number | null>(initialVotesPerUser);

  useEffect(() => {
    let live = true;
    productPolicy(productId).then((votes) => {
      if (live) setVotesPerUser(votes);
    });
    return () => {
      live = false;
    };
  }, [productId]);

  const remove = (
    <form action={removeVoteAction.bind(null, bugId)} className="stack">
      <button type="submit">{t('vote.removeMyVote', undefined, locale)}</button>
    </form>
  );

  if (votesPerUser === null) {
    return (
      <>
        <p>{t('vote.unavailable', undefined, locale)}</p>
        {myVote > 0 && remove}
      </>
    );
  }
  if (votesPerUser === 0) {
    return (
      <>
        <p>{t('vote.disabled', undefined, locale)}</p>
        {myVote > 0 && remove}
      </>
    );
  }
  return (
    <>
      <form action={saveVoteAction.bind(null, bugId)} className="stack">
        <label>
          {t('vote.count', undefined, locale)}{' '}
          <input name="count" type="number" min="1" defaultValue={myVote || ''} />
        </label>
        <button type="submit">{t('vote.save', undefined, locale)}</button>
      </form>
      {remove}
    </>
  );
}
