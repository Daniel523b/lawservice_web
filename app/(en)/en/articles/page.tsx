import { postsIndexRoute } from '@/views/posts';

const route = postsIndexRoute('en', 'article');

export const metadata = route.metadata;
export default route.Page;
