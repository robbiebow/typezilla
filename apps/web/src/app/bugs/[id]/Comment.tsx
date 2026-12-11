import { renderCommentMarkdown } from '@typezilla/shared';
import { editCommentAction, tagCommentAction } from '../../../lib/actions';

export interface CommentData {
  id: number;
  authorEmail: string;
  text: string;
  createdAt: string;
  isMarkdown: boolean;
  tags?: string[];
  collapsed?: boolean;
  canTag?: boolean;
}

/** Plain comments render as escaped preformatted text; Markdown comments as sanitized HTML. */
export function CommentBody({ text, isMarkdown }: { text: string; isMarkdown: boolean }) {
  if (!isMarkdown) return <pre>{text}</pre>;
  return (
    <div
      className="comment-markdown"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: renderCommentMarkdown escapes/sanitizes (stripDangerousMarkup + escapeHtml)
      dangerouslySetInnerHTML={{ __html: renderCommentMarkdown(text) }}
    />
  );
}

export function Comment({
  bugId,
  index,
  canEdit,
  comment,
  t,
}: {
  bugId: number;
  index: number;
  canEdit: boolean;
  comment: CommentData;
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  const tags = comment.tags ?? [];
  const anchor = `comment-${index + 1}`;
  const createdAt = comment.createdAt;
  return (
    <article className="comment" id={anchor}>
      <header className="comment-header">
        <span className="comment-author">{comment.authorEmail}</span>
        <time dateTime={createdAt}>{new Date(createdAt).toISOString()}</time>
        <a className="comment-permalink" href={`#${anchor}`}>
          {t('bug.commentPermalink')}
        </a>
        <a className="comment-reply" href={`?reply=${index + 1}`}>
          {t('bug.reply')}
        </a>
      </header>
      <details open={!comment.collapsed}>
        <summary>
          {t('bug.commentSummary', { index: index + 1, author: comment.authorEmail })}
        </summary>
        <CommentBody text={comment.text} isMarkdown={comment.isMarkdown} />
        {tags.length > 0 && (
          <ul className="comment-tags">
            {tags.map((tag) => (
              <li key={tag} className="tag-chip">
                {tag}
              </li>
            ))}
          </ul>
        )}
      </details>
      {comment.canTag && (
        <form
          className="comment-tag-editor"
          action={tagCommentAction.bind(null, bugId, comment.id)}
        >
          <label>
            {t('bug.commentTags')} <input name="tags" value={tags.join(', ')} />
          </label>
          <button type="submit">{t('bug.save')}</button>
        </form>
      )}
      {canEdit && (
        <form className="stack" action={editCommentAction.bind(null, bugId, comment.id)}>
          <label>
            {t('bug.editLabel')} <textarea name="text" defaultValue={comment.text} />
          </label>
          <button type="submit">{t('bug.save')}</button>
        </form>
      )}
    </article>
  );
}
