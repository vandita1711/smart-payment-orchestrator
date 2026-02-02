const fs = require("fs");
const path = require("path");

const express = require("express");
const cors = require("cors");

const processPayment = require("./paymentRouter");
const { handleGatewayWebhook, simulateUpiApproval } = require("./webhooks");

const app = express();
const PORT = process.env.PORT || 5000;


const transactionsFile = path.join(__dirname, "data", "transactions.json");

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Payment Backend is running");
});

// PAYMENT API
app.post("/pay", async (req, res) => {
  const { amount, method } = req.body;

  const paymentId = "PAY_" + Date.now();

  const data = JSON.parse(fs.readFileSync(transactionsFile));

  const transaction = {
    id: paymentId,
    amount,
    method,
    status: method === "UPI" ? "AWAITING_APPROVAL" : "PROCESSING",
    gateway: null,
    time: new Date().toISOString(),
  };

  data.push(transaction);
  fs.writeFileSync(transactionsFile, JSON.stringify(data, null, 2));

  res.json({
    paymentId,
    status: transaction.status,
  });

  if (method === "UPI") {
    simulateUpiApproval(paymentId);
    return;
  }

  const result = await processPayment(amount, method);
  handleGatewayWebhook(paymentId, result.status, result.gateway);
});

// ✅ STEP 2A: MONITORING METRICS API
app.get("/metrics", (req, res) => {
  const data = JSON.parse(fs.readFileSync(transactionsFile));

  const total = data.length;
  const success = data.filter(t => t.status === "SUCCESS").length;
  const failed = data.filter(t => t.status === "FAILED").length;

  const successRate =
    total === 0 ? 0 : ((success / total) * 100).toFixed(2);

  const byMethod = {};
  data.forEach(t => {
    if (!byMethod[t.method]) {
      byMethod[t.method] = { total: 0, success: 0 };
    }
    byMethod[t.method].total++;
    if (t.status === "SUCCESS") {
      byMethod[t.method].success++;
    }
  });

  res.json({
    totalTransactions: total,
    success,
    failed,
    successRate,
    byMethod,
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


