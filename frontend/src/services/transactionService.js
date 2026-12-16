
const API_URL = "/api/transactions";

// Get all transactions
export async function getTransactions() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to retrieve transactions");
  }

  const result = await response.json();

  return result.data;
}

// Add a new transaction
export async function addTransaction(transactionData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(transactionData),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to add transaction");
  }

  return result;
}

// Update an existing transaction
export async function updateTransaction(id, transactionData) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(transactionData),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update transaction");
  }

  return result;
}

// Delete a transaction
export async function deleteTransaction(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to delete transaction");
  }

  return result;
}
