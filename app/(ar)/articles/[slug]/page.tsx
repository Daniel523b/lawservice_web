import { postRoute } from '@/views/posts';

const route = postRoute('ar', 'article');

export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
