import { postsIndexRoute } from '@/views/posts';

const route = postsIndexRoute('ar', 'news');

export const metadata = route.metadata;
export default route.Page;
