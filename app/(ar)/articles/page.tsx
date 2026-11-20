import { postsIndexRoute } from '@/views/posts';

const route = postsIndexRoute('ar', 'article');

export const metadata = route.metadata;
export default route.Page;
