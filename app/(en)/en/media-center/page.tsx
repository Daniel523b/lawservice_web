import { postsIndexRoute } from '@/views/posts';

const route = postsIndexRoute('en', 'news');

export const metadata = route.metadata;
export default route.Page;
