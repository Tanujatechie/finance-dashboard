import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
} from "recharts";
import "./App.css";
import { initialTransactions } from "./data";

function App() {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [role, setRole] = useState("viewer");
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Summary
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  // Filter
  const filteredTransactions = transactions.filter((t) =>
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  // Delete
  const deleteTransaction = (id) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  // Insights
  const expenses = transactions.filter((t) => t.type === "expense");
  let highestCategory = "None";

  if (expenses.length > 0) {
    const highest = expenses.reduce((max, t) =>
      t.amount > max.amount ? t : max
    );
    highestCategory = highest.category;
  }

  // Chart Data
  const chartData = transactions.map((t) => ({
    date: t.date,
    amount: t.amount,
  }));

  const categoryData = [];
  transactions.forEach((t) => {
    if (t.type === "expense") {
      const existing = categoryData.find((c) => c.name === t.category);
      if (existing) {
        existing.value += t.amount;
      } else {
        categoryData.push({ name: t.category, value: t.amount });
      }
    }
  });

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <h1>Finance Dashboard</h1>

      {/* Dark Mode Toggle */}
      <button onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "Light Mode" : "Dark Mode"}
      </button>

      {/* Role Switch */}
      <div>
        <label>Select Role: </label>
        <select onChange={(e) => setRole(e.target.value)}>
          <option value="viewer">Viewer</option>
          <option value="admin">Admin</option>
        </select>
        <p>Current Role: {role}</p>
      </div>

      {/* Summary */}
      <h2>Summary</h2>
      <div className="row">
        <div className="card green fade-in">
          <h3>Balance</h3>
          <p>₹{balance}</p>
        </div>

        <div className="card blue fade-in">
          <h3>Income</h3>
          <p>₹{income}</p>
        </div>

        <div className="card red fade-in">
          <h3>Expense</h3>
          <p>₹{expense}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="row">
        <div className="box fade-in">
          <h2>Transaction Trend</h2>
          <LineChart width={400} height={250} data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="amount" />
          </LineChart>
        </div>

        <div className="box fade-in">
          <h2>Spending by Category</h2>
          <PieChart width={400} height={250}>
            <Pie data={categoryData} dataKey="value" nameKey="name" outerRadius={80} />
            <Tooltip />
          </PieChart>
        </div>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search category..."
        onChange={(e) => setSearch(e.target.value)}
        className="search-input"
      />

      {/* Transactions */}
      <h2>Transactions</h2>
      {filteredTransactions.length === 0 ? (
        <p>No transactions found</p>
      ) : (
        filteredTransactions.map((t) => (
          <div key={t.id} className="transaction fade-in">
            <p>
              {t.date} | {t.category} | ₹{t.amount} | {t.type}
            </p>

            {role === "admin" && (
              <button
                onClick={() => deleteTransaction(t.id)}
                className="delete-btn"
              >
                Delete
              </button>
            )}
          </div>
        ))
      )}

      {/* Insights */}
      <div className="box fade-in">
        <h2>Insights</h2>
        <p>Highest Spending Category: {highestCategory}</p>
      </div>
    </div>
  );
}

export default App;