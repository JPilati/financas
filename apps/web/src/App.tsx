import { useEffect, useState } from 'react';

type ApiStatus = 'verificando' | 'online' | 'offline';

// Tela provisória da Parte 0: só confirma que o front fala com a API.
export function App() {
  const [status, setStatus] = useState<ApiStatus>('verificando');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => setStatus(res.ok ? 'online' : 'offline'))
      .catch(() => setStatus('offline'));
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-slate-50 p-4 text-slate-900">
      <h1 className="text-3xl font-bold">Finanças</h1>
      <p role="status">API: {status}</p>
    </main>
  );
}
