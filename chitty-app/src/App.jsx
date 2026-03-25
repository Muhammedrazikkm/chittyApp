import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import AddChitty from "./pages/AddChitty";
import ChittyList from "./pages/ChittyList";
import ManagePayment from "./pages/ManagePayment";
import Notifications from "./pages/Notifications";
import Reports from "./pages/Reports";
import 'toastr/build/toastr.min.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add" element={<AddChitty />} />
        <Route path="/list" element={<ChittyList />} />
        <Route path="/pay/:id" element={<ManagePayment />} />
        <Route path="/notify" element={<Notifications />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;