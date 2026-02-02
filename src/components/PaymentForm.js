import { useState } from "react";

function PaymentForm() {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");
  const [status, setStatus] = useState("");

  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [walletId, setWalletId] = useState("");

  // 🔁 Poll backend for final payment status
  const pollPaymentStatus = (paymentId) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(
          `https://smart-payment-orchestrator.onrender.com/payment-status/${paymentId}`
        );
        const data = await res.json();

        if (data.status === "SUCCESS") {
          setStatus("✅ Payment successful");
          clearInterval(interval);
        }

        if (data.status === "FAILED") {
          setStatus("❌ Payment failed");
          clearInterval(interval);
        }
      } catch (err) {
        clearInterval(interval);
        setStatus("⚠️ Unable to verify payment status");
      }
    }, 2000);
  };

  const handlePayment = async () => {
    // ---------- VALIDATION ----------
    if (!amount || amount <= 0) {
      setStatus("⚠️ Please enter a valid payment amount");
      return;
    }

    if (method === "UPI") {
      if (!upiId) {
        setStatus("⚠️ Please enter your UPI ID to continue");
        return;
      }
      if (!upiId.includes("@")) {
        setStatus("⚠️ That doesn’t look like a valid UPI ID");
        return;
      }
    }

    if (method === "CARD") {
      if (!cardNumber || !expiry || !cvv) {
        setStatus("⚠️ Please fill in all card details");
        return;
      }
      if (cardNumber.length < 12) {
        setStatus("⚠️ Please enter a valid card number");
        return;
      }
      if (cvv.length !== 3) {
        setStatus("⚠️ CVV should be a 3-digit number");
        return;
      }
    }

    if (method === "WALLET") {
      if (!walletId) {
        setStatus("⚠️ Please enter your wallet phone number or email");
        return;
      }
    }
    // ---------- END VALIDATION ----------

    setStatus("🔄 Initiating payment...");

    try {
      const response = await fetch(
        "https://smart-payment-orchestrator.onrender.com/pay",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount,
            method,
            details: {
              upiId,
              cardNumber,
              expiry,
              cvv,
              walletId,
            },
          }),
        }
      );

      const data = await response.json();

      // ✅ REALISTIC UPI COLLECT HANDLING
      if (data.status === "AWAITING_APPROVAL") {
        setStatus("📲 Waiting for approval in your UPI app…");
        pollPaymentStatus(data.paymentId);
        return;
      }

      // CARD / WALLET
      setStatus("⏳ Processing payment…");
      pollPaymentStatus(data.paymentId);
    } catch (error) {
      setStatus("⚠️ Payment service unavailable");
    }
  };

  return (
    <div style={styles.card}>
      <h2>Complete your payment</h2>

      <div style={styles.summary}>
        <p style={{ fontSize: "12px", color: "#555" }}>Amount payable</p>
        <h3 style={{ margin: "4px 0" }}>₹{amount || "--"}</h3>
      </div>

      <input
        type="number"
        placeholder="Enter Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        style={styles.input}
      />

      <select
        value={method}
        onChange={(e) => setMethod(e.target.value)}
        style={styles.input}
      >
        <option value="UPI">UPI</option>
        <option value="CARD">Card</option>
        <option value="WALLET">Wallet</option>
      </select>

      {method === "UPI" && (
        <input
          type="text"
          placeholder="example@upi"
          value={upiId}
          onChange={(e) => setUpiId(e.target.value)}
          style={styles.input}
        />
      )}

      {method === "CARD" && (
        <>
          <input
            type="text"
            placeholder="Card Number"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            style={styles.input}
          />
          <input
            type="text"
            placeholder="MM/YY"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            style={styles.input}
          />
          <input
            type="password"
            placeholder="CVV"
            value={cvv}
            onChange={(e) => setCvv(e.target.value)}
            style={styles.input}
          />
        </>
      )}

      {method === "WALLET" && (
        <input
          type="text"
          placeholder="Mobile or Email"
          value={walletId}
          onChange={(e) => setWalletId(e.target.value)}
          style={styles.input}
        />
      )}

      <button onClick={handlePayment} style={styles.button}>
        Pay Now
      </button>

      {status && <p style={{ marginTop: "12px" }}>{status}</p>}
    </div>
  );
}

const styles = {
  card: {
    width: "380px",
    margin: "80px auto",
    padding: "24px",
    borderRadius: "18px",
    backgroundColor: "#ffffff",
    boxShadow: "0 15px 40px rgba(0,0,0,0.12)",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  summary: {
    backgroundColor: "#f8fafc",
    padding: "12px",
    borderRadius: "12px",
    marginBottom: "16px",
  },
  input: {
    width: "100%",
    padding: "11px",
    marginBottom: "12px",
    borderRadius: "10px",
    border: "1px solid #ddd",
    fontSize: "14px",
  },
  button: {
    width: "100%",
    padding: "13px",
    borderRadius: "12px",
    backgroundColor: "#16a34a",
    color: "white",
    border: "none",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
};

export default PaymentForm;



