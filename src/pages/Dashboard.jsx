import { useState, useEffect } from "react";
import {
  FaShoppingCart,
  FaBus,
  FaUtensils,
  FaHeartbeat,
  FaQuestionCircle,
  FaEdit,
  FaTrash,
  FaSyncAlt,
} from "react-icons/fa";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import API from "../api/axios";
import "../styles/dashboard.css";

ChartJS.register(ArcElement, Tooltip, Legend);

// Icon mapping
const categoryIcons = {
  Shopping: <FaShoppingCart />,
  Transport: <FaBus />,
  Food: <FaUtensils />,
  Health: <FaHeartbeat />,
  Other: <FaQuestionCircle />,
};

// Category normalization
const normalizeCategory = (cat) => {
  if (!cat) return "Other";
  const c = cat.toLowerCase();
  if (c === "shopping") return "Shopping";
  if (c === "transport" || c === "transportation") return "Transport";
  if (c === "food") return "Food";
  if (c === "health") return "Health";
  return "Other";
};

// --- SummaryCards ---
const SummaryCards = ({ data }) => (
  <div className="summary-cards">
    {[
      { title: "Total Income", value: `₹${data.totalIncome || 0}` },
      { title: "Total Expenses", value: `₹${data.totalExpenses || 0}` },
      { title: "Net Balance", value: `₹${data.netBalance || 0}` },
    ].map((c) => (
      <div key={c.title} className="card">
        <p>{c.title}</p>
        <p>{c.value}</p>
      </div>
    ))}
  </div>
);

// --- ExpenseCategoryGrid ---
const ExpenseCategoryGrid = ({ data = {} }) => {
  const categories = ["Shopping", "Food", "Transport", "Health", "Other"];

  const chartData = {
    labels: categories,
    datasets: [
      {
        data: categories.map((c) => data[c] || 0),
        backgroundColor: ["#1e90ff", "#ff7f50", "#32cd32", "#ff69b4", "#d3d3d3"],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div>
      <div className="expense-category-grid">
        {categories.map((cat) => (
          <div key={cat} className="expense-card">
            <div className="expense-icon">{categoryIcons[cat] || categoryIcons["Other"]}</div>
            <div className="expense-info">
              <p className="expense-title">{cat}</p>
              <p className="expense-value">₹{data[cat] || 0}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="chart-card" style={{ maxWidth: "400px", margin: "0 auto" }}>
        <Doughnut
          data={chartData}
          options={{
            plugins: { legend: { position: "bottom" } },
            maintainAspectRatio: false,
          }}
        />
      </div>
    </div>
  );
};

// --- TransactionsTable ---
const TransactionsTable = ({ transactions, onEdit, onDelete }) => (
  <div className="table-card">
    <table className="transactions-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Description</th>
          <th>Category</th>
          <th>Amount</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {transactions.length ? (
          transactions.map((tx) => (
            <tr key={tx._id}>
              <td>{new Date(tx.date).toLocaleDateString()}</td>
              <td>{tx.description}</td>
              <td>
                <span className="category-tag">{normalizeCategory(tx.category)}</span>
              </td>
              <td className={tx.amount >= 0 ? "text-green-400" : "text-red-400"}>
                {tx.amount >= 0 ? "+" : "-"}₹{Math.abs(tx.amount)}
              </td>
              <td className="row-actions">
                <button className="icon-btn" title="Edit" onClick={() => onEdit(tx)}>
                  <FaEdit />
                </button>
                <button className="icon-btn-red" title="Delete" onClick={() => onDelete(tx._id)}>
                  <FaTrash />
                </button>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={5} className="empty-state">
              No transactions found
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

// --- Dashboard ---
const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [dashboardData, setDashboardData] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netBalance: 0,
    categoryBreakdown: {},
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Login first");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await API.get("/transactions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const txs = res.data.transactions || [];
      setTransactions(txs);

      let totalIncome = 0;
      let totalExpenses = 0;
      const categoryBreakdown = {};

      txs.forEach((t) => {
        const cat = normalizeCategory(t.category);
        if (t.amount > 0) totalIncome += t.amount;
        else {
          totalExpenses += Math.abs(t.amount);
          categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + Math.abs(t.amount);
        }
      });

      const netBalance = totalIncome - totalExpenses;

      setDashboardData({ totalIncome, totalExpenses, netBalance, categoryBreakdown });
    } catch (err) {
      console.error(err);
      alert("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDelete = async (id) => {
    const token = localStorage.getItem("token");
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await API.delete(`/transactions/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchDashboardData(); // Refresh after deletion
    } catch (err) {
      alert("Delete failed");
    }
  };

  const handleEdit = async (tx) => {
    const description = prompt("Description", tx.description);
    if (description === null) return;
    const amount = Number(prompt("Amount", tx.amount));
    if (isNaN(amount)) return alert("Amount must be a number");
    const category = prompt("Category", tx.category);
    if (category === null) return;
    const date = prompt("Date YYYY-MM-DD", new Date(tx.date).toISOString().slice(0, 10));
    if (date === null) return;

    const token = localStorage.getItem("token");
    try {
      await API.put(
        `/transactions/${tx._id}`,
        { description, amount, category, date },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchDashboardData(); // Refresh after edit
    } catch (err) {
      alert("Update failed");
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );

  return (
    <div className="dashboard-container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h1>Dashboard</h1>
        <button 

          className="icon-btn"
          title="Refresh"
          onClick={fetchDashboardData}
          style={{width:"200px", display: "flex", alignItems: "center", gap: "1.3rem", }}
        >
          <FaSyncAlt /> Refresh
        </button>
      </div>
      <SummaryCards data={dashboardData} />
      <ExpenseCategoryGrid data={dashboardData.categoryBreakdown} />
      <TransactionsTable transactions={transactions} onEdit={handleEdit} onDelete={handleDelete} />
    </div>
  );
};

export default Dashboard;
