import { notFound } from 'next/navigation';
import { apiAuthed, errorMessage } from '../../../../lib/api';
import { getLocale, getT } from '../../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../../lib/search';
import { TreeControls } from './TreeControls';

interface TreeNode {
  id: number;
  summary: string;
  status: string;
  resolution: string | null;
  children: TreeNode[];
}
interface DependencyTree {
  bugId: number;
  maxdepth: number;
  realdepth: number;
  hideResolved: boolean;
  dependsOn: TreeNode;
  blocked: TreeNode;
}

function TreeBranch({ node }: { node: TreeNode }) {
  return (
    <ul>
      {node.children.map((child) => (
        <li key={child.id}>
          <a href={`/bugs/${child.id}`}>
            {child.id} {child.summary}
          </a>{' '}
          {child.status}
          {child.resolution ? ` ${child.resolution}` : ''}
          {child.children.length > 0 && <TreeBranch node={child} />}
        </li>
      ))}
    </ul>
  );
}

export default async function BugTreePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const t = await getT();
  const locale = await getLocale();
  const { id: idOrAlias } = await params;
  const maxdepth = await firstParam(searchParams, 'maxdepth');
  const hideResolved = await firstParam(searchParams, 'hide_resolved');
  const query = new URLSearchParams();
  if (maxdepth) query.set('maxdepth', maxdepth);
  if (hideResolved) query.set('hide_resolved', hideResolved);
  const qs = query.toString();
  const treeRes = await apiAuthed<DependencyTree>(
    `/rest/bug/${encodeURIComponent(idOrAlias)}/dependencytree${qs ? `?${qs}` : ''}`,
  );
  if (treeRes.status === 404) notFound();
  if (!treeRes.ok) return <p className="error">{errorMessage(treeRes, locale)}</p>;
  const tree = treeRes.body;

  return (
    <>
      <h1>{t('bug.dependencyTree')}</h1>
      <TreeControls
        bugId={tree.bugId}
        locale={locale}
        initialMaxdepth={maxdepth}
        initialHideResolved={tree.hideResolved}
      />
      <h2>{t('bug.dependsOn')}</h2>
      <TreeBranch node={tree.dependsOn} />
      <h2>{t('bug.blocks')}</h2>
      <TreeBranch node={tree.blocked} />
    </>
  );
}
