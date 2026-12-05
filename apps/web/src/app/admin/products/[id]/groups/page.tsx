import { GROUP_CONTROLS } from '@typezilla/shared';
import { notFound } from 'next/navigation';
import { saveGroupControlAction } from '../../../../../lib/actions';
import { apiAuthed, numericIdOrNotFound, errorMessage, type Page } from '../../../../../lib/api';
import { getLocale, getT } from '../../../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../../../lib/search';
import { ErrorAlert } from '../../../../ErrorAlert';

interface GroupControl {
  groupId: number;
  name: string;
  memberControl: string;
  otherControl: string;
  entry: boolean;
  canConfirm: boolean;
  editBugs: boolean;
}

function ControlSelect({ name, value }: { name: string; value: string }) {
  return (
    <select name={name} defaultValue={value} aria-label={name}>
      {GROUP_CONTROLS.map((c) => (
        <option key={c}>{c}</option>
      ))}
    </select>
  );
}

export default async function GroupControlsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const t = await getT();
  const locale = await getLocale();
  const { id } = await params;
  const productId = numericIdOrNotFound(id);
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<GroupControl>>(`/rest/product/${productId}/group`);
  if (res.status === 404) notFound();
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  return (
    <>
      <h1>{t('admin.groupControls.heading', { id })}</h1>
      <ErrorAlert message={error} />
      <table>
        <thead>
          <tr>
            <th>{t('admin.groupControls.group')}</th>
            <th>{t('admin.groupControls.member')}</th>
            <th>{t('admin.groupControls.other')}</th>
            <th>{t('admin.groupControls.entry')}</th>
            <th>{t('admin.groupControls.canConfirm')}</th>
            <th>{t('admin.groupControls.editBugs')}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {res.body.data.map((g) => (
            <tr key={g.groupId}>
              <td>{g.name}</td>
              <td colSpan={6}>
                <form action={saveGroupControlAction.bind(null, productId, g.groupId)}>
                  <ControlSelect name="memberControl" value={g.memberControl} />
                  <ControlSelect name="otherControl" value={g.otherControl} />
                  <label>
                    <input type="checkbox" name="entry" defaultChecked={g.entry} />{' '}
                    {t('admin.groupControls.entry')}
                  </label>
                  <label>
                    <input type="checkbox" name="canConfirm" defaultChecked={g.canConfirm} />{' '}
                    {t('admin.groupControls.canConfirm')}
                  </label>
                  <label>
                    <input type="checkbox" name="editBugs" defaultChecked={g.editBugs} />{' '}
                    {t('admin.groupControls.editBugs')}
                  </label>
                  <button type="submit">{t('admin.groupControls.save')}</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
