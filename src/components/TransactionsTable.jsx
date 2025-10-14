import { FaEdit, FaTrash } from "react-icons/fa";

const normalizeCategory = (cat) => {
  if (!cat) return "Other";
  const c = cat.toLowerCase();
  if (c === "shopping") return "Shopping";
  if (c === "transport" || c === "transportation") return "Transport";
  if (c === "food") return "Food";
  if (c === "health") return "Health";
  return "Other";
};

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

export default TransactionsTable;
