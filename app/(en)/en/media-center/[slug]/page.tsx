import { postRoute } from '@/views/posts';

const route = postRoute('en', 'news');

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
