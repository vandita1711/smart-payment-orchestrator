function gatewayC(amount, method) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const random = Math.random();

      if (random < 0.5) {
        resolve({ status: "SUCCESS", gateway: "Gateway C" });
      } else if (random < 0.8) {
        resolve({ status: "FAILED", gateway: "Gateway C" });
      } else {
        resolve({ status: "TIMEOUT", gateway: "Gateway C" });
      }
    }, 2500);
  });
}

module.exports = gatewayC;
