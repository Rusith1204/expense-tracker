
import { useEffect, useState } from "react";
import {
  Bell,
  CalendarDays,
  Search,
  Plus,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import SummaryCard from "../components/SummaryCard";
import ExpenseChart from "../components/ExpenseChart";
import CategoryChart from "../components/CategoryChart";
import TransactionTable from "../components/TransactionTable";
import AddTransactionForm from "../components/AddTransactionForm";
import EditTransactionForm from "../components/EditTransactionForm";

import {
  getTransactions,
  deleteTransaction,
} from "../services/transactionService";

function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Delete confirmation modal states
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Success notification state
  const [notification, setNotification] = useState("");

  // Fetch transactions
  const fetchTransactions = async () => {
    try {
      setError("");
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    fetchTransactions();
  }, []);

  // Automatically hide success notification
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  // Refresh dashboard after adding or editing
  const handleTransactionAdded = async () => {
    await fetchTransactions();
  };

  const handleTransactionUpdated = async () => {
    await fetchTransactions();
  };

  // Open delete confirmation modal
  const handleDelete = (transaction) => {
    setTransactionToDelete(transaction);
  };

  // Close delete confirmation modal
  const closeDeleteModal = () => {
    if (isDeleting) return;
    setTransactionToDelete(null);
  };

  // Confirm and delete transaction
  const confirmDelete = async () => {
    if (!transactionToDelete || isDeleting) return;

    try {
      setIsDeleting(true);

      await deleteTransaction(transactionToDelete._id);
      await fetchTransactions();

      setTransactionToDelete(null);
      setNotification("Transaction deleted successfully!");
    } catch (error) {
      alert(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // Open edit form
  const handleEdit = (transaction) => {
    setSelectedTransaction(transaction);
  };

  // Calculate totals
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );

  const totalBalance = totalIncome - totalExpenses;

  const formatCurrency = (amount) =>
    `Rs. ${amount.toLocaleString("en-US")}`;

  return (
    <div className="flex min-h-screen bg-[#090e1a] text-white">
      <div className="hidden md:block">
        <Sidebar />
      </div>

      <main className="min-w-0 flex-1 p-5 md:p-8">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-400">Welcome back!</p>

            <h1 className="mt-1 text-2xl font-bold text-white md:text-3xl">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Here's what's happening with your finances.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-800 bg-[#111b2d] px-4 py-3 text-sm text-slate-400 sm:flex">
              <Search size={17} />
              <span>Search...</span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#111b2d] p-3 text-slate-400">
              <Bell size={19} />
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500 font-semibold text-white">
              R
            </div>
          </div>
        </header>

        {/* Financial Overview */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">
            Financial Overview
          </h2>

          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#111b2d] px-3 py-2 text-xs text-slate-400">
            <CalendarDays size={15} />
            November 2026
          </div>
        </div>

        {/* Add Transaction Button */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
          >
            <Plus size={18} />
            Add Transaction
          </button>
        </div>

        {/* Summary Cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard
            title="Total Balance"
            amount={formatCurrency(totalBalance)}
            change="Live data"
            type="balance"
          />

          <SummaryCard
            title="Total Income"
            amount={formatCurrency(totalIncome)}
            change="Live data"
            type="income"
          />

          <SummaryCard
            title="Total Expenses"
            amount={formatCurrency(totalExpenses)}
            change="Live data"
            type="expense"
          />
        </section>

        {/* Charts */}
        <section className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="xl:col-span-2">
            {loading ? (
              <div className="rounded-2xl border border-slate-800 bg-[#111b2d] p-8 text-center text-slate-400">
                Loading chart data...
              </div>
            ) : (
              <ExpenseChart transactions={transactions} />
            )}
          </div>

          {!loading && (
            <CategoryChart transactions={transactions} />
          )}
        </section>

        {/* Recent Transactions */}
        <section>
          {loading ? (
            <div className="rounded-2xl border border-slate-800 bg-[#111b2d] p-8 text-center text-slate-400">
              Loading transactions...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-500/30 bg-[#111b2d] p-8 text-center text-rose-400">
              {error}
            </div>
          ) : (
            <TransactionTable
              transactions={transactions}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </section>

        {/* Footer */}
        <footer className="mt-8 border-t border-slate-800 pt-5 text-center text-xs text-slate-600">
          ExpenseFlow © 2026. Personal Finance Tracker.
        </footer>

      </main>

      {/* Add Transaction Form */}
      {showAddForm && (
        <AddTransactionForm
          onClose={() => setShowAddForm(false)}
          onTransactionAdded={handleTransactionAdded}
        />
      )}

      {/* Edit Transaction Form */}
      {selectedTransaction && (
        <EditTransactionForm
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          onTransactionUpdated={handleTransactionUpdated}
        />
      )}

      {/* Delete Confirmation Modal */}
      {transactionToDelete && (
        <div
          className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeDeleteModal}
        >
          <div
            className="modal-content w-full max-w-md rounded-2xl border border-slate-700/80 bg-[#111b2d] p-6 shadow-2xl shadow-black/40"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10">
                  <Trash2 size={21} className="text-rose-400" />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Delete Transaction
                  </h2>

                  <p className="text-xs text-slate-500">
                    Confirmation required
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={isDeleting}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            {/* Warning Message */}
            <div className="mb-5 flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <AlertTriangle
                size={19}
                className="mt-0.5 shrink-0 text-amber-400"
              />

              <p className="text-sm leading-6 text-slate-300">
                Are you sure you want to delete this transaction?
                This action cannot be undone.
              </p>
            </div>

            {/* Transaction Details */}
            <div className="mb-6 rounded-xl border border-slate-800 bg-[#0b1424] p-4">
              <p className="mb-2 text-xs text-slate-500">
                Transaction details
              </p>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {transactionToDelete.description ||
                      transactionToDelete.category}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {transactionToDelete.category}
                  </p>
                </div>

                <p
                  className={`shrink-0 text-sm font-semibold ${
                    transactionToDelete.type === "income"
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }`}
                >
                  {transactionToDelete.type === "income" ? "+" : "-"} Rs.{" "}
                  {Number(transactionToDelete.amount).toLocaleString("en-US")}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={isDeleting}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={16} />
                {isDeleting ? "Deleting..." : "Delete Transaction"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {notification && (
        <div
          className="toast-notification fixed right-5 top-5 z-[100] flex w-[calc(100%-40px)] max-w-sm items-center gap-3 rounded-xl border border-emerald-500/30 bg-[#112c29] p-4 shadow-2xl shadow-black/30"
          role="status"
          aria-live="polite"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
            <CheckCircle2
              size={22}
              className="text-emerald-400"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-emerald-300">
              Success!
            </p>

            <p className="mt-1 text-xs text-slate-300">
              {notification}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNotification("")}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

    </div>
  );
}

export default Dashboard;
