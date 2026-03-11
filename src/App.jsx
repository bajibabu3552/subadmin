import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";

const Dashboard = () => {
  return <h1 className="text-2xl font-bold p-6">Welcome Dashboard</h1>;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}

export default App;
