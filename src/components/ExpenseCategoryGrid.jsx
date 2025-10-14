import { FaShoppingCart, FaBus, FaUtensils, FaHeartbeat, FaQuestionCircle } from "react-icons/fa";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const categoryIcons = {
  Shopping: <FaShoppingCart />,
  Transport: <FaBus />,
  Food: <FaUtensils />,
  Health: <FaHeartbeat />,
  Other: <FaQuestionCircle />,
};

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

export default ExpenseCategoryGrid;
