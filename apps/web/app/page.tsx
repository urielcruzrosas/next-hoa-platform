import { Card, CardContent, CardHeader, CardTitle } from '@hoa/ui';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl p-10">
      <h1 className="mb-6 text-3xl font-bold">NexT HOA Platform</h1>
      <Card>
        <CardHeader>
          <CardTitle>Fase 0 — Base scaffolding</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-600">
          <p>Turborepo monorepo with Zero Trust middleware is running.</p>
          <p>
            Next step: implement a domain under <code>domains/</code> following the pattern in{' '}
            <code>domains/shared</code> (see project README).
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
