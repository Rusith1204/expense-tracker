
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const COLORS = [
  "#818cf8",
  "#34d399",
  "#fbbf24",
  "#f472b6",
  "#38bdf8",
  "#fb923c",
  "#a78bfa",
];

function CategoryChart({ transactions }) {
  // Select expense transactions only
  const expenses = transactions.filter(
    (transaction) => transaction.type === "expense"
  );

  // Calculate total expenses
  const totalExpenses = expenses.reduce(
    (total, transaction) => total + Number(transaction.amount),
    0
  );

  // Group expenses by category
  const categoryTotals = expenses.reduce((result, transaction) => {
    const category = transaction.category;
    const amount = Number(transaction.amount);

    result[category] = (result[category] || 0) + amount;

    return result;
  }, {});

  // Prepare chart data
  const data = Object.entries(categoryTotals).map(
    ([name, value], index) => ({
      name,
      value,
      percentage: (value / totalExpenses) * 100,
      color: COLORS[index % COLORS.length],
    })
  );

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111b2d] p-5">
      <h3 className="font-semibold text-white">
        Expense Categories
      </h3>

      <p className="mt-1 text-xs text-slate-500">
        Spending distribution
      </p>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          No expense data available.
        </div>
      ) : (
        <>
          <div className="mt-3 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {data.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111b2d",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                  formatter={(value) => [
                    `Rs. ${Number(value).toLocaleString("en-US")}`,
                    "Expenses",
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {data.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="text-xs text-slate-400">
                  {item.name}
                </span>

                <span className="ml-auto text-xs font-semibold text-white">
                  {item.percentage.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default CategoryChart;
