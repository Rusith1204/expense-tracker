
import { useEffect, useMemo, useState } from "react";

import {
  Bell,
  CalendarDays,
  Search,
  Plus,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle2,
  Filter,
  RotateCcw,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import SummaryCard from "../components/SummaryCard";
import ExpenseChart from "../components/ExpenseChart";
import CategoryChart from "../components/CategoryChart";
import TransactionTable from "../components/TransactionTable";
import AddTransactionForm from "../components/AddTransactionForm";
import EditTransactionForm from "../components/EditTransactionForm";
import TransactionsPage from "./TransactionsPage";
import ReportsPage from "./ReportsPage";
import SettingsPage from "./SettingsPage";

import {
  getTransactions,
  deleteTransaction,
} from "../services/transactionService";

function Dashboard() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Delete modal states
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Notification state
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

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Automatically hide notification
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  // Refresh after adding or editing
  const handleTransactionAdded = async () => {
    await fetchTransactions();
  };

  const handleTransactionUpdated = async () => {
    await fetchTransactions();
  };

  // Delete transaction
  const handleDelete = (transaction) => {
    setTransactionToDelete(transaction);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setTransactionToDelete(null);
  };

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

  // Edit transaction
  const handleEdit = (transaction) => {
    setSelectedTransaction(transaction);
  };

  // Convert transaction date to local YYYY-MM-DD format
  const getLocalDateString = (dateValue) => {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Get categories automatically from existing transactions
  const categories = useMemo(() => {
    return [
      ...new Set(
        transactions
          .map((transaction) => transaction.category)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [transactions]);

  // Apply all filters together
  const filteredTransactions = useMemo(() => {
    const searchValue = searchTerm.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const description = (
        transaction.description || ""
      ).toLowerCase();

      const category = (
        transaction.category || ""
      ).toLowerCase();

      const matchesSearch =
        description.includes(searchValue) ||
        category.includes(searchValue);

      const matchesType =
        typeFilter === "all" ||
        transaction.type === typeFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        transaction.category === categoryFilter;

      const transactionDate = getLocalDateString(transaction.date);

      const matchesStartDate =
        !startDate || transactionDate >= startDate;

      const matchesEndDate =
        !endDate || transactionDate <= endDate;

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [
    transactions,
    searchTerm,
    typeFilter,
    categoryFilter,
    startDate,
    endDate,
  ]);

  // Check whether any filter is active
  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    typeFilter !== "all" ||
    categoryFilter !== "all" ||
    startDate !== "" ||
    endDate !== "";

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setStartDate("");
    setEndDate("");
  };

  // Calculate totals using all transactions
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

      {/* Sidebar */}
      <div className="hidden md:block">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
        />
      </div>

      <main className="min-w-0 flex-1 p-5 md:p-8">

        {/* Dashboard Page */}
        {activePage === "Dashboard" ? (
          <>
            {/* Dashboard Header */}
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-400">
                  Welcome back!
                </p>

                <h1 className="mt-1 text-2xl font-bold text-white md:text-3xl">
                  Dashboard
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Here's what's happening with your finances.
                </p>
              </div>

              <div className="flex items-center gap-3">

                {/* Search with live results */}
                <div className="relative">
                  <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#111b2d] px-4 py-3 text-sm text-slate-400 transition focus-within:border-indigo-500">
                    <Search size={17} className="shrink-0" />

                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(event) =>
                        setSearchTerm(event.target.value)
                      }
                      placeholder="Search transactions..."
                      className="w-32 bg-transparent text-sm text-white outline-none placeholder:text-slate-500 sm:w-48"
                      aria-label="Search transactions"
                    />

                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => setSearchTerm("")}
                        className="text-slate-500 transition hover:text-white"
                        aria-label="Clear search"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  {searchTerm.trim() && (
                    <div className="absolute right-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-700 bg-[#111b2d] shadow-2xl shadow-black/40">

                      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Search Results
                        </p>

                        <span className="rounded-full bg-indigo-500/15 px-2 py-1 text-xs font-medium text-indigo-300">
                          {filteredTransactions.length} found
                        </span>
                      </div>

                      {filteredTransactions.length > 0 ? (
                        <div className="max-h-80 overflow-y-auto">
                          {filteredTransactions.slice(0, 8).map((transaction) => (
                            <button
                              key={transaction._id}
                              type="button"
                              onClick={() => {
                                setSelectedTransaction(transaction);
                                setSearchTerm("");
                              }}
                              className="flex w-full items-center justify-between gap-3 border-b border-slate-800/70 px-4 py-3 text-left transition last:border-b-0 hover:bg-slate-800/70"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">
                                  {transaction.description || transaction.category}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {transaction.category} ·{" "}
                                  {new Date(transaction.date).toLocaleDateString("en-GB")}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 text-sm font-semibold ${
                                  transaction.type === "income"
                                    ? "text-emerald-400"
                                    : "text-rose-400"
                                }`}
                              >
                                {transaction.type === "income" ? "+" : "-"} Rs.{" "}
                                {Number(transaction.amount).toLocaleString("en-US")}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-8 text-center">
                          <Search size={22} className="mx-auto mb-2 text-slate-600" />

                          <p className="text-sm font-medium text-slate-300">
                            No transactions found
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Try changing your search or filters.
                          </p>
                        </div>
                      )}

                      {filteredTransactions.length > 8 && (
                        <p className="border-t border-slate-800 px-4 py-2 text-center text-xs text-slate-500">
                          Showing first 8 results. See all results below.
                        </p>
                      )}
                    </div>
                  )}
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

            {/* Recent Transactions and Filters */}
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
                <>
                  {/* Filter Panel */}
                  <div className="mb-5 rounded-2xl border border-slate-800 bg-[#111b2d] p-5">

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Filter size={18} className="text-indigo-400" />

                        <div>
                          <h2 className="font-semibold text-white">
                            Filter Transactions
                          </h2>

                          <p className="mt-1 text-xs text-slate-500">
                            Find transactions using multiple filters
                          </p>
                        </div>
                      </div>

                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:text-rose-400"
                        >
                          <RotateCcw size={14} />
                          Clear Filters
                        </button>
                      )}
                    </div>

                    {/* Transaction Type */}
                    <div className="mb-5">
                      <label className="mb-2 block text-xs font-medium text-slate-400">
                        Transaction Type
                      </label>

                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: "All", value: "all" },
                          { label: "Income", value: "income" },
                          { label: "Expense", value: "expense" },
                        ].map((filter) => (
                          <button
                            key={filter.value}
                            type="button"
                            onClick={() => setTypeFilter(filter.value)}
                            className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                              typeFilter === filter.value
                                ? "border-indigo-500 bg-indigo-500/15 text-indigo-300"
                                : "border-slate-700 text-slate-400 hover:bg-slate-800"
                            }`}
                          >
                            {filter.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Category and Date Filters */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                      <div>
                        <label
                          htmlFor="categoryFilter"
                          className="mb-2 block text-xs font-medium text-slate-400"
                        >
                          Category
                        </label>

                        <select
                          id="categoryFilter"
                          value={categoryFilter}
                          onChange={(event) =>
                            setCategoryFilter(event.target.value)
                          }
                          className="w-full rounded-xl border border-slate-700 bg-[#0b1424] px-3 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
                        >
                          <option value="all">All Categories</option>

                          {categories.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="startDate"
                          className="mb-2 block text-xs font-medium text-slate-400"
                        >
                          From Date
                        </label>

                        <input
                          id="startDate"
                          type="date"
                          value={startDate}
                          max={endDate || undefined}
                          onChange={(event) =>
                            setStartDate(event.target.value)
                          }
                          className="w-full rounded-xl border border-slate-700 bg-[#0b1424] px-3 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="endDate"
                          className="mb-2 block text-xs font-medium text-slate-400"
                        >
                          To Date
                        </label>

                        <input
                          id="endDate"
                          type="date"
                          value={endDate}
                          min={startDate || undefined}
                          onChange={(event) =>
                            setEndDate(event.target.value)
                          }
                          className="w-full rounded-xl border border-slate-700 bg-[#0b1424] px-3 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Results Information */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Recent Transactions
                      </h2>

                      <p className="mt-1 text-xs text-slate-500">
                        {hasActiveFilters
                          ? `Showing ${filteredTransactions.length} of ${transactions.length} transactions`
                          : `${transactions.length} transactions in total`}
                      </p>
                    </div>

                    {hasActiveFilters && (
                      <span className="rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300">
                        Filters applied
                      </span>
                    )}
                  </div>

                  {/* Transaction Table */}
                  {filteredTransactions.length > 0 ? (
                    <TransactionTable
                      transactions={filteredTransactions}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ) : (
                    <div className="rounded-2xl border border-slate-800 bg-[#111b2d] px-5 py-12 text-center">
                      <Search
                        size={28}
                        className="mx-auto mb-3 text-slate-600"
                      />

                      <h3 className="font-semibold text-white">
                        No transactions found
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        Try changing your search or filter selections.
                      </p>

                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-600"
                        >
                          Clear All Filters
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Dashboard Footer */}
            <footer className="mt-8 border-t border-slate-800 pt-5 text-center text-xs text-slate-600">
              ExpenseFlow © 2026. Personal Finance Tracker.
            </footer>
          </>
        ) : activePage === "Transactions" ? (
           <TransactionsPage />
        ) : activePage === "Reports" ? (
           <ReportsPage />
        ) : activePage === "Settings" ? (
           <SettingsPage />
        ) : (
          /* Reports and Settings Placeholder */
          <div>
            <p className="text-sm text-slate-400">
              ExpenseFlow / {activePage}
            </p>

            <h1 className="mt-2 text-2xl font-bold text-white md:text-3xl">
              {activePage}
            </h1>

            <div className="mt-6 rounded-2xl border border-slate-800 bg-[#111b2d] p-8">
              <h2 className="text-lg font-semibold text-white">
                {activePage} Page
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                This page is under development. We will add its functionality soon.
              </p>

              <button
                type="button"
                onClick={() => setActivePage("Dashboard")}
                className="mt-6 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Add Transaction Form - Dashboard */}
      {showAddForm && (
        <AddTransactionForm
          onClose={() => setShowAddForm(false)}
          onTransactionAdded={handleTransactionAdded}
        />
      )}

      {/* Edit Transaction Form - Dashboard */}
      {selectedTransaction && (
        <EditTransactionForm
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          onTransactionUpdated={handleTransactionUpdated}
        />
      )}

      {/* Delete Confirmation Modal - Dashboard */}
      {transactionToDelete && (
        <div
          className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeDeleteModal}
        >
          <div
            className="modal-content w-full max-w-md rounded-2xl border border-slate-700/80 bg-[#111b2d] p-6 shadow-2xl shadow-black/40"
            onClick={(event) => event.stopPropagation()}
          >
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
