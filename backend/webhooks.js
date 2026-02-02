const fs = require("fs");
const path = require("path");

const transactionsFile = path.join(__dirname, "data", "transactions.json");

function handleGatewayWebhook(paymentId, status, gateway) {
  const data = JSON.parse(fs.readFileSync(transactionsFile));
  const index = data.findIndex(t => t.id === paymentId);

  if (index === -1) return;

  data[index].status = status;
  data[index].gateway = gateway;

  fs.writeFileSync(transactionsFile, JSON.stringify(data, null, 2));

  console.log(
    `[WEBHOOK] Payment ${paymentId} updated to ${status} by ${gateway}`
  );
}

// 🔥 NEW: Simulate UPI approval after delay
function simulateUpiApproval(paymentId) {
  setTimeout(() => {
    const approved = Math.random() > 0.2; // 80% approve

    const finalStatus = approved ? "SUCCESS" : "FAILED";
    handleGatewayWebhook(paymentId, finalStatus, "UPI");

    console.log(
      `[UPI COLLECT] User ${
        approved ? "approved" : "rejected"
      } payment ${paymentId}`
    );
  }, 4000); // user takes time to approve
}

module.exports = {
  handleGatewayWebhook,
  simulateUpiApproval,
};

