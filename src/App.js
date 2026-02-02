import PaymentForm from "./components/PaymentForm";
import Dashboard from "./components/Dashboard";

function App() {
  return (
    <div>
      <h1 style={{ textAlign: "center" }}>Smart Payment Orchestrator</h1>
      <PaymentForm />
      <Dashboard />
    </div>
  );
}

export default App;
