import { GROUP_CONTROLS } from '@typezilla/shared';
import { notFound } from 'next/navigation';
import { saveGroupControlAction } from '../../../../../lib/actions';
import { apiAuthed, numericIdOrNotFound, errorMessage, type Page } from '../../../../../lib/api';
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
      {GROUP_CONTROLS.map((c) => <option key={c}>{c}</option>)}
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
  const { id } = await params;
  const productId = numericIdOrNotFound(id);
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<GroupControl>>(`/rest/product/${productId}/group`);
  if (res.status === 404) notFound();
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  return (
    <>
      <h1>Group controls for product {id}</h1>
      <ErrorAlert message={error} />
      <table>
        <thead>
          <tr><th>Group</th><th>Member</th><th>Other</th><th>Entry</th><th>Can confirm</th><th>Edit bugs</th><th /></tr>
        </thead>
        <tbody>
          {res.body.data.map((g) => (
            <tr key={g.groupId}>
              <td>{g.name}</td>
              <td colSpan={6}>
                <form action={saveGroupControlAction.bind(null, productId, g.groupId)}>
                  <ControlSelect name="memberControl" value={g.memberControl} />
                  <ControlSelect name="otherControl" value={g.otherControl} />
                  <label><input type="checkbox" name="entry" defaultChecked={g.entry} /> Entry</label>
                  <label><input type="checkbox" name="canConfirm" defaultChecked={g.canConfirm} /> Can confirm</label>
                  <label><input type="checkbox" name="editBugs" defaultChecked={g.editBugs} /> Edit bugs</label>
                  <button type="submit">Save</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
