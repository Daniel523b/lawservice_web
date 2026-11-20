import type { ReactNode } from 'react';
import '../globals.css';
import { RootDocument } from '@/components/layout/RootDocument';
import { rootMetadata, rootViewport } from '@/lib/root-metadata';

export const metadata = rootMetadata('ar');
export const viewport = rootViewport;

export default function ArabicRootLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="ar">{children}</RootDocument>;
}
