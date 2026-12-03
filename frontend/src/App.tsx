import { Navigate, Route, Routes } from 'react-router-dom';
import { Layouts } from './components/Layouts.tsx';
import { ProtectedRoute } from './components/ProtectedRoute.tsx';
import { AdminForm } from './pages/AdminForm.tsx';
import { AdminList } from './pages/AdminList.tsx';
import { EmployeeForm } from './pages/EmployeeForm.tsx';
import { EmployeeList } from './pages/EmployeeList.tsx';
import { Login } from './pages/Login.tsx';

/**
 * App routing table.
 * - /login is public
 * - CRUD pages sit under ProtectedRoute (JWT + admin type) + Layouts (nav shell)
 */
function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Authenticated admin area */}
      <Route element={<ProtectedRoute requireType="admin" />}>
        <Route element={<Layouts />}>
          <Route path="/admins" element={<AdminList />} />
          <Route path="/admins/new" element={<AdminForm />} />
          <Route path="/admins/:id/edit" element={<AdminForm />} />

          <Route path="/employees" element={<EmployeeList />} />
          <Route path="/employees/new" element={<EmployeeForm />} />
          <Route path="/employees/:id/edit" element={<EmployeeForm />} />
        </Route>
      </Route>

      {/* Default entry: go to login (or admins if already logged in — Login handles that). */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
