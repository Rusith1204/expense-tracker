
import { useState } from "react";
import { X, Plus } from "lucide-react";
import { addTransaction } from "../services/transactionService";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function AddTransactionForm({ onClose, onTransactionAdded }) {
  const today = getTodayDate();

  const [formData, setFormData] = useState({
    type: "expense",
    amount: "",
    category: "Food",
    description: "",
    date: today,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const amount = Number(formData.amount);

    if (
      formData.amount.trim() === "" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }

    if (!formData.category.trim()) {
      setError("Please select a category.");
      return;
    }

    if (!formData.date) {
      setError("Please select a transaction date.");
      return;
    }

    if (formData.date > today) {
      setError("Future dates are not allowed.");
      return;
    }

    try {
      setLoading(true);

      await addTransaction({
        ...formData,
        amount,
      });

      await onTransactionAdded();
      onClose();
    } catch (error) {
      setError(error.message || "Failed to add transaction.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#111b2d] p-6 shadow-2xl">

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              Add Transaction
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Enter your income or expense details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Transaction Type
            </label>

            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-xl border border-slate-700 bg-[#0d1423] px-4 py-3 text-white outline-none focus:border-indigo-500 disabled:opacity-50"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Amount (Rs.)
            </label>

            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              min="0.01"
              step="0.01"
              required
              disabled={loading}
              className="w-full rounded-xl border border-slate-700 bg-[#0d1423] px-4 py-3 text-white outline-none focus:border-indigo-500 disabled:opacity-50"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Category
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-xl border border-slate-700 bg-[#0d1423] px-4 py-3 text-white outline-none focus:border-indigo-500 disabled:opacity-50"
            >
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Shopping">Shopping</option>
              <option value="Housing">Housing</option>
              <option value="Bills">Bills</option>
              <option value="Education">Education</option>
              <option value="Health">Health</option>
              <option value="Salary">Salary</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Description
            </label>

            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="e.g. Lunch, Monthly salary..."
              disabled={loading}
              className="w-full rounded-xl border border-slate-700 bg-[#0d1423] px-4 py-3 text-white outline-none focus:border-indigo-500 disabled:opacity-50"
            />
          </div>

          {/* Transaction Date */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Transaction Date
            </label>

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              max={today}
              required
              disabled={loading}
              className="w-full rounded-xl border border-slate-700 bg-[#0d1423] px-4 py-3 text-white outline-none focus:border-indigo-500 disabled:opacity-50"
            />

            <p className="mt-1 text-xs text-slate-500">
              You can select today or any previous date.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400"
            >
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              {loading ? "Saving..." : "Save Transaction"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default AddTransactionForm;
