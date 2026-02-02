function gatewayB(amount, method) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const random = Math.random();

      if (random < 0.6) {
        resolve({ status: "SUCCESS", gateway: "Gateway B" });
      } else if (random < 0.85) {
        resolve({ status: "FAILED", gateway: "Gateway B" });
      } else {
        resolve({ status: "TIMEOUT", gateway: "Gateway B" });
      }
    }, 2000);
  });
}

module.exports = gatewayB;
