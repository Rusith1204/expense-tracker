
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function ExpenseChart({ transactions }) {
  // Get the latest 6 months
  const today = new Date();

  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth() - 5 + index,
      1
    );

    return {
      year: date.getFullYear(),
      monthIndex: date.getMonth(),
      month: date.toLocaleDateString("en-US", {
        month: "short",
      }),
      income: 0,
      expenses: 0,
    };
  });

  // Calculate monthly income and expenses
  transactions.forEach((transaction) => {
    const date = new Date(transaction.date);

    const monthData = months.find(
      (item) =>
        item.year === date.getFullYear() &&
        item.monthIndex === date.getMonth()
    );

    if (!monthData) return;

    const amount = Number(transaction.amount);

    if (transaction.type === "income") {
      monthData.income += amount;
    } else if (transaction.type === "expense") {
      monthData.expenses += amount;
    }
  });

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111b2d] p-5">
      <div className="mb-6">
        <h3 className="font-semibold text-white">
          Income vs Expenses
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          Monthly financial overview (Last 6 months)
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={months} barGap={8}>
            <CartesianGrid
              stroke="#263449"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              stroke="#64748b"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              stroke="#64748b"
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value / 1000}k`}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#111b2d",
                border: "1px solid #334155",
                borderRadius: "12px",
                color: "#fff",
              }}
              formatter={(value) => [
                `Rs. ${Number(value).toLocaleString("en-US")}`,
              ]}
            />

            <Bar
              dataKey="income"
              name="Income"
              fill="#818cf8"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="#34d399"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default ExpenseChart;
