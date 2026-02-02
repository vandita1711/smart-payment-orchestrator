function gatewayA(amount, method) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const random = Math.random();

      if (random < 0.7) {
        resolve({ status: "SUCCESS", gateway: "Gateway A" });
      } else if (random < 0.9) {
        resolve({ status: "FAILED", gateway: "Gateway A" });
      } else {
        resolve({ status: "TIMEOUT", gateway: "Gateway A" });
      }
    }, 1500);
  });
}

module.exports = gatewayA;
