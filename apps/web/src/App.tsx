import { useCallback, useEffect, useState } from "react";
import type { Comment as CommentType, User } from "@practice/shared";
import { fetchComments, login, setToken } from "./api/client";
import { CommentList } from "./components/CommentList";
import { LoginForm } from "./components/LoginForm";
import { OrderLookup } from "./components/OrderLookup";
import { SearchPanel } from "./components/SearchPanel";
import { usePolling } from "./hooks/usePolling";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loginError, setLoginError] = useState<string | undefined>(undefined);
  const [comments, setComments] = useState<CommentType[]>([]);

  const loadComments = useCallback(() => {
    fetchComments()
      .then(setComments)
      .catch(() => {
        // Best-effort background refresh; a failed poll shouldn't crash the UI.
      });
  }, []);

  useEffect(() => {
    if (user) {
      loadComments();
    }
  }, [user, loadComments]);

  // Refresh comments periodically so new ones show up without a manual
  // reload. See hooks/usePolling.ts (R4) for the planted issue this relies on.
  usePolling(loadComments, 15_000);

  async function handleLogin(email: string, password: string) {
    setLoginError(undefined);
    try {
      const result = await login(email, password);
      setToken(result.token);
      setUser(result.user);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    }
  }

  if (!user) {
    return (
      <main>
        <h1>Practice App</h1>
        <LoginForm onSubmit={handleLogin} errorMessage={loginError} />
      </main>
    );
  }

  return (
    <main>
      <h1>Welcome, {user.name}</h1>
      <section>
        <h2>Comments</h2>
        <CommentList comments={comments} />
      </section>
      <section>
        <OrderLookup />
      </section>
      <section>
        <SearchPanel />
      </section>
    </main>
  );
}
