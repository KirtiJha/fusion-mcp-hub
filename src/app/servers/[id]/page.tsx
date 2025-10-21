import { notFound } from 'next/navigation';
import { getServerById } from '@/lib/server-detail-data';
import { ServerDetailClient } from '@/components/ServerDetailClient';

interface ServerDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ServerDetailPage({ params }: ServerDetailPageProps) {
  const { id } = await params;
  const server = await getServerById(id);

  if (!server) {
    notFound();
  }

  return <ServerDetailClient server={server} />;
}

// Enable ISR with 5 minute revalidation
export const revalidate = 300;
