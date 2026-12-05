import { NextResponse } from 'next/server';
import { api } from '../../../../../lib/api';

/**
 * Same-origin proxy so client components (the edit form's product cascade) can
 * load a product's applicable custom-field definitions with the session cookie.
 */
export async function GET(request: Request) {
  const productId = new URL(request.url).searchParams.get('productId');
  const res = await api(
    `/rest/field/custom/applicable?productId=${encodeURIComponent(productId ?? '')}`,
  );
  return NextResponse.json(res.body, { status: res.status });
}
