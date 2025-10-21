/**
 * Dynamic component loader for code splitting
 * This helps reduce the initial bundle size by loading components only when needed
 */

import dynamic from 'next/dynamic';

// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center p-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-300"></div>
  </div>
);

// Dynamically import heavy components
export const DynamicServerDetailClient = dynamic(
  () => import('@/components/ServerDetailClient').then((mod) => ({ default: mod.ServerDetailClient })),
  {
    loading: () => <LoadingSpinner />,
    ssr: true, // Enable SSR for better SEO
  }
);

export const DynamicAddServerFromGitHubModal = dynamic(
  () => import('@/components/AddServerFromGitHubModal').then((mod) => ({ default: mod.AddServerFromGitHubModal })),
  {
    loading: () => <LoadingSpinner />,
    ssr: false, // Modals don't need SSR
  }
);

export const DynamicWorkflowTemplateCard = dynamic(
  () => import('@/components/composition/WorkflowTemplateCard').then((mod) => ({ default: mod.WorkflowTemplateCard })),
  {
    loading: () => <LoadingSpinner />,
    ssr: true,
  }
);

// Export more as needed
