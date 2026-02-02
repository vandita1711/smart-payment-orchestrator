const fs = require("fs");
const path = require("path");

const gatewayA = require("./services/gatewayA");
const gatewayB = require("./services/gatewayB");
const gatewayC = require("./services/gatewayC");

const transactionsFile = path.join(__dirname, "data", "transactions.json");

// STEP 1: Calculate gateway success stats
function getGatewayStats() {
  const data = JSON.parse(fs.readFileSync(transactionsFile));

  const stats = {
    "Gateway A": { success: 0, total: 0 },
    "Gateway B": { success: 0, total: 0 },
    "Gateway C": { success: 0, total: 0 },
  };

  data.forEach(t => {
    if (stats[t.gateway]) {
      stats[t.gateway].total++;
      if (t.status === "SUCCESS") {
        stats[t.gateway].success++;
      }
    }
  });

  return stats;
}

// STEP 2: Sort gateways by success rate
// We prioritize gateways based on historical reliability
// because real-world gateway performance fluctuates over time
function getSortedGateways() {
  const stats = getGatewayStats();

  const gateways = [
    { name: "Gateway A", fn: gatewayA },
    { name: "Gateway B", fn: gatewayB },
    { name: "Gateway C", fn: gatewayC },
  ];

  gateways.sort((a, b) => {
    const rateA =
      stats[a.name].total === 0
        ? 0
        : stats[a.name].success / stats[a.name].total;

    const rateB =
      stats[b.name].total === 0
        ? 0
        : stats[b.name].success / stats[b.name].total;

    return rateB - rateA;
  });

  return gateways;
}

// Timeout wrapper to avoid hanging gateway calls
function withTimeout(promise, timeoutMs) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("TIMEOUT")), timeoutMs)
    ),
  ]);
}

// STEP 3: MAIN payment orchestration logic
async function processPayment(amount, method) {
  const gateways = getSortedGateways();
  const MAX_RETRIES = 2;
  const TIMEOUT = 2000;

  for (let g of gateways) {
    let attempts = 0;

    while (attempts < MAX_RETRIES) {
      attempts++;

      try {
        const result = await withTimeout(
          g.fn(amount, method),
          TIMEOUT
        );

        console.log(
          `[${new Date().toISOString()}] ${g.name} | attempt ${attempts} | status: ${result.status}`
        );

        if (result.status === "SUCCESS") {
          return result;
        }
      } catch (error) {
        console.log(
          `[${new Date().toISOString()}] ${g.name} | attempt ${attempts} | TIMEOUT`
        );
      }
    }

    console.log(
      `[${new Date().toISOString()}] ${g.name} exhausted retries — switching gateway`
    );
  }

  return { status: "FAILED", gateway: "NONE" };
}

// EXPORT function
module.exports = processPayment;

