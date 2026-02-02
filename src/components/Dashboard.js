import { useEffect, useState } from "react";

function Dashboard() {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/metrics")
      .then(res => res.json())
      .then(data => setMetrics(data));
  }, []);

  if (!metrics) return <p>Loading metrics…</p>;

  return (
    <div style={{ marginTop: "40px", textAlign: "center" }}>
      <h3>📊 Payment Monitoring</h3>

      <p>Total Transactions: {metrics.total}</p>
      <p>Success Rate: {metrics.successRate}%</p>

      <h4>By Payment Method</h4>
      {Object.entries(metrics.byMethod).map(([method, stats]) => {
        const rate =
          stats.total === 0
            ? 0
            : ((stats.success / stats.total) * 100).toFixed(1);

        return (
          <p key={method}>
            {method}: {rate}% success
          </p>
        );
      })}
    </div>
  );
}

export default Dashboard;

