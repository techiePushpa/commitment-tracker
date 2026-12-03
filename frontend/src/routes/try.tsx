import { createFileRoute, Navigate } from '@tanstack/react-router';
export const Route = createFileRoute('/try')({
  head: () => ({ meta: [
    { title: 'Try Cadence — Your daily workspace' },
    { name: 'description', content: 'Explore your Cadence daily plan without an account.' },
    { property: 'og:title', content: 'Try Cadence — Your daily workspace' },
    { property: 'og:description', content: 'Explore your Cadence daily plan without an account.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <Navigate to="/dashboard" replace />,
});
