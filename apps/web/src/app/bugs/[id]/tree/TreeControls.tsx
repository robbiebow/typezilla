'use client';

import { useRouter } from 'next/navigation';
import { t, type Locale } from '@typezilla/shared';

/**
 * Dependency-tree controls: Apply pushes the bug's tree route with the
 * current `maxdepth` / `hide_resolved` values, re-running the server-side
 * fetch with the matching query parameters.
 */
export function TreeControls({
  bugId,
  locale,
  initialMaxdepth,
  initialHideResolved,
}: {
  bugId: number;
  locale: Locale;
  initialMaxdepth?: string;
  initialHideResolved?: boolean;
}) {
  const router = useRouter();
  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const params = new URLSearchParams();
        const maxdepth = (form.get('maxdepth') as string | null)?.trim() ?? '';
        if (maxdepth) params.set('maxdepth', maxdepth);
        if (form.get('hide_resolved') !== null) params.set('hide_resolved', '1');
        const qs = params.toString();
        router.push(`/bugs/${bugId}/tree${qs ? `?${qs}` : ''}`);
      }}
    >
      <label>
        {t('bug.treeMaxdepth', undefined, locale)}
        <input name="maxdepth" type="number" min={0} defaultValue={initialMaxdepth ?? ''} />
      </label>
      <label>
        {t('bug.treeHideResolved', undefined, locale)}
        <input name="hide_resolved" type="checkbox" defaultChecked={initialHideResolved} />
      </label>
      <button type="submit">{t('common.apply', undefined, locale)}</button>
    </form>
  );
}
