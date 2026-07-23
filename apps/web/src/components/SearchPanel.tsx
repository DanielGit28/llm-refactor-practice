import { useState } from "react";
import type { User } from "@practice/shared";
import { searchUsers } from "../api/client";

export function SearchPanel() {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<User[]>([]);

  async function handleSearch() {
    const found = await searchUsers("name", term);
    setResults(found);
  }

  return (
    <div>
      <h3>Search users by name</h3>
      <input
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        placeholder="Search name"
      />
      <button onClick={handleSearch}>Search</button>
      <ul>
        {results.map((user) => (
          <li key={user.id}>
            {user.name} ({user.email})
          </li>
        ))}
      </ul>
    </div>
  );
}
