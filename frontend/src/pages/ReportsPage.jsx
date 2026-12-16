
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  TrendingUp,
  TrendingDown,
  Wallet,
  FileBarChart,
} from "lucide-react";

import SummaryCard from "../components/SummaryCard";
import ExpenseChart from "../components/ExpenseChart";
import CategoryChart from "../components/CategoryChart";

import { getTransactions } from "../services/transactionService";

function ReportsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    const fetchReportData = async () => {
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

    fetchReportData();
  }, []);

  // Convert date to local YYYY-MM-DD format
  const getLocalDateString = (dateValue) => {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Filter transactions by selected date range
  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const transactionDate = getLocalDateString(transaction.date);

      const matchesStartDate =
        !startDate || transactionDate >= startDate;

      const matchesEndDate =
        !endDate || transactionDate <= endDate;

      return matchesStartDate && matchesEndDate;
    });
  }, [transactions, startDate, endDate]);

  // Calculate income
  const totalIncome = filteredTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );

  // Calculate expenses
  const totalExpenses = filteredTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );

  // Calculate savings
  const netSavings = totalIncome - totalExpenses;

  const formatCurrency = (amount) =>
    `Rs. ${amount.toLocaleString("en-US")}`;

  const clearDateFilters = () => {
    setStartDate("");
    setEndDate("");
  };

  const hasDateFilter = startDate !== "" || endDate !== "";

  return (
    <div className="min-w-0">

      {/* Page Header */}
      <header className="mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15">
            <FileBarChart size={24} className="text-indigo-400" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white md:text-3xl">
              Financial Reports
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Analyze your income, expenses and savings.
            </p>
          </div>
        </div>
      </header>

      {/* Date Filter */}
      <section className="mb-6 rounded-2xl border border-slate-800 bg-[#111b2d] p-5">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={18} className="text-indigo-400" />

          <h2 className="font-semibold text-white">
            Report Period
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="reportStartDate"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              From Date
            </label>

            <input
              id="reportStartDate"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#0b1424] px-3 py-3 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="reportEndDate"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              To Date
            </label>

            <input
              id="reportEndDate"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#0b1424] px-3 py-3 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearDateFilters}
              disabled={!hasDateFilter}
              className="w-full rounded-xl border border-slate-700 px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear Date Filter
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          {hasDateFilter
            ? "Showing transactions within the selected date range."
            : "Showing reports for all available transactions."}
        </p>
      </section>

      {/* Loading and Error States */}
      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-[#111b2d] p-10 text-center text-slate-400">
          Loading report data...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-[#111b2d] p-8 text-center text-rose-400">
          {error}
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard
              title="Total Income"
              amount={formatCurrency(totalIncome)}
              change="Selected period"
              type="income"
            />

            <SummaryCard
              title="Total Expenses"
              amount={formatCurrency(totalExpenses)}
              change="Selected period"
              type="expense"
            />

            <SummaryCard
              title="Net Savings"
              amount={formatCurrency(netSavings)}
              change="Income - Expenses"
              type="balance"
            />
          </section>

          {/* Report Charts */}
          <section className="mb-8">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-white">
                Financial Analysis
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Visual overview of your financial activity.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <ExpenseChart transactions={filteredTransactions} />
              </div>

              <CategoryChart transactions={filteredTransactions} />
            </div>
          </section>

          {/* Report Summary */}
          <section className="rounded-2xl border border-slate-800 bg-[#111b2d] p-5">
            <h2 className="mb-5 font-semibold text-white">
              Report Summary
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <TrendingUp size={19} className="text-emerald-400" />

                  <span className="text-sm text-slate-400">
                    Income
                  </span>
                </div>

                <span className="text-sm font-semibold text-emerald-400">
                  {formatCurrency(totalIncome)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <TrendingDown size={19} className="text-rose-400" />

                  <span className="text-sm text-slate-400">
                    Expenses
                  </span>
                </div>

                <span className="text-sm font-semibold text-rose-400">
                  {formatCurrency(totalExpenses)}
                </span>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Wallet size={19} className="text-indigo-400" />

                    <span className="text-sm font-medium text-white">
                      Net Savings
                    </span>
                  </div>

                  <span className={`text-sm font-bold ${
                    netSavings >= 0
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }`}>
                    {formatCurrency(netSavings)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500">
                Based on {filteredTransactions.length} transactions.
              </p>
            </div>
          </section>
        </>
      )}

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-800 pt-5 text-center text-xs text-slate-600">
        ExpenseFlow © 2026. Personal Finance Tracker.
      </footer>
    </div>
  );
}

export default ReportsPage;
