import { useApiStatus, type ApiStatus } from "./useApiStatus.ts";

const messages: Record<ApiStatus, string> = {
  checking: "Memeriksa status API…",
  ready: "API siap menerima request",
  not_ready: "API hidup, tetapi database belum bisa dipakai",
  unreachable: "API tidak bisa dihubungi",
};

export function App() {
  const status = useApiStatus();

  return (
    <main>
      <h1>Tataruma</h1>
      <p>Perlengkapan rumah</p>
      <p role="status" className={`status status-${status}`}>
        {messages[status]}
      </p>
    </main>
  );
}
