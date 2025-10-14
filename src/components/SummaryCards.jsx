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

export default SummaryCards;
