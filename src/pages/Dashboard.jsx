import { useState, useEffect } from "react";
import { FaSyncAlt } from "react-icons/fa";
import API from "../api/axios";
import "../styles/dashboard.css";
import SummaryCards from "../components/SummaryCards";
import ExpenseCategoryGrid from "../components/ExpenseCategoryGrid";
import TransactionsTable from "../components/TransactionsTable";

const normalizeCategory = (cat) => {
  if (!cat) return "Other";
  const c = cat.toLowerCase();
  if (c === "shopping") return "Shopping";
  if (c === "transport" || c === "transportation") return "Transport";
  if (c === "food") return "Food";
  if (c === "health") return "Health";
  return "Other";
};

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [dashboardData, setDashboardData] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netBalance: 0,
    categoryBreakdown: {},
  });
  const [loading, setLoading] = useState(true);

  // pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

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
      await API.delete(`/transactions/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchDashboardData();
    } catch (err) {
      alert("Delete failed", err);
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
      fetchDashboardData();
    } catch (err) {
      alert("Update failed", err);
    }
  };

  if (loading)
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#black",
          zIndex: 9999,
        }}
      >
        <div
          style={{
            border: "5px solid #ccc",
            borderTop: "5px solid #1e90ff",
            borderRadius: "50%",
            width: "50px",
            height: "50px",
            animation: "spin 1s linear infinite",
          }}
        ></div>
        <p style={{ marginTop: "15px", color: "#1e90ff", fontFamily: "Inter, sans-serif" }}>
          Loading Dashboard...
        </p>
        <style>
          {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
        </style>
      </div>
    );


  // --- pagination calculation ---
  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentTransactions = transactions.slice(indexOfFirst, indexOfLast);

  const handlePageChange = (pageNum) => setCurrentPage(pageNum);

  return (
    <div className="dashboard-container">
      <div className="flex justify-between items-center">
        <h1>Dashboard</h1>
      </div>

      <SummaryCards data={dashboardData} />
      <ExpenseCategoryGrid data={dashboardData.categoryBreakdown} />

      <button
        className="icon-btn"
        title="Refresh"
        onClick={fetchDashboardData}
        style={{
          width: "200px",
          display: "flex",
          alignItems: "center",
          gap: "1.3rem",
          marginTop: "15px",
          marginBottom: "15px",
        }}
      >
        <FaSyncAlt />
        Refresh
      </button>

      <TransactionsTable
        transactions={currentTransactions}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Pagination Controls */}
      {/* Pagination Controls */}
      {transactions.length > itemsPerPage && (
        <div className="pagination-controls">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Prev
          </button>

          <span className="page-indicator">
            {currentPage}
          </span>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
