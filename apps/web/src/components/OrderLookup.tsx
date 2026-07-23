import { useState } from "react";
import type { Order } from "@practice/shared";
import { fetchOrder } from "../api/client";

export function OrderLookup() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleLookup() {
    setError(null);
    try {
      const result = await fetchOrder(orderId);
      setOrder(result);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : "Failed to fetch order");
    }
  }

  return (
    <div>
      <h3>Look up an order</h3>
      <input
        value={orderId}
        onChange={(event) => setOrderId(event.target.value)}
        placeholder="Order id"
      />
      <button onClick={handleLookup}>Look up</button>
      {error ? <p role="alert">{error}</p> : null}
      {order ? <pre>{JSON.stringify(order, null, 2)}</pre> : null}
    </div>
  );
}
