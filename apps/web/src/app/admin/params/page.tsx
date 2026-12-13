import { PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY } from '@typezilla/shared/params';
import { setParamAction } from '../../../lib/actions';
import { apiAuthed, errorMessage } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface ParamRow {
  name: string;
  value: string;
}

/** Documented GET /rest/param response (see params.test-int.ts). */
interface ParamListBody {
  data: { params: ParamRow[]; total: number };
}

export default async function ParamsPage({ searchParams }: { searchParams: SearchParams }) {
  const res = await apiAuthed<ParamListBody>('/rest/param');
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;

  const byName = new Map(res.body.data.params.map((p) => [p.name, p.value]));
  return (
    <>
      <h1>{t('admin.params.heading')}</h1>
      <ErrorAlert message={error} />
      {PARAM_PANELS.map((panel) => (
        <section key={panel}>
          <h2>{panel}</h2>
          <table>
            <thead>
              <tr>
                <th>{t('admin.params.colName')}</th>
                <th>{t('admin.params.colValue')}</th>
              </tr>
            </thead>
            <tbody>
              {PARAM_NAMES.filter((name) => PARAM_REGISTRY[name].panel === panel).map((name) => {
                const spec = PARAM_REGISTRY[name];
                return (
                  <tr key={name}>
                    <td>
                      <code>{name}</code>
                    </td>
                    <td>
                      <form action={setParamAction} className="stack">
                        <input type="hidden" name="name" value={name} />
                        {spec.type === 'b' ? (
                          <label>
                            <input
                              type="checkbox"
                              name="value"
                              value="1"
                              defaultChecked={byName.get(name) === '1'}
                            />
                          </label>
                        ) : (
                          <input name="value" defaultValue={byName.get(name) ?? ''} size={40} />
                        )}
                        <button type="submit">{t('admin.params.save')}</button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
    </>
  );
}
