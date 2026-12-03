import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { employeesApi } from '../api';

/**
 * Create (POST /employees) or edit (GET + PATCH /employees/:id) an employee.
 * Includes department — required by EmployeeDto (min length 2).
 */
export function EmployeeForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isEdit || !id) return;
    void (async () => {
      try {
        const employee = await employeesApi.get(Number(id));
        setName(employee.name);
        setEmail(employee.email);
        setDepartment(employee.department);
        setRole(employee.role);
        setStatus(employee.status);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load employee');
      }
    })();
  }, [id, isEdit]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isEdit && id) {
        await employeesApi.update(Number(id), {
          name,
          email,
          department,
          role,
          status,
          ...(password ? { password } : {}),
        });
      } else {
        await employeesApi.create({
          name,
          email,
          department,
          role,
          password,
        });
      }
      navigate('/employees');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>{isEdit ? 'Edit employee' : 'New employee'}</h1>
        <Link to="/employees">Back to list</Link>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <label>
          Name (min 3)
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={3}
          />
        </label>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Department (min 2)
          <input
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
            minLength={2}
          />
        </label>

        <label>
          Role
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
            minLength={1}
          />
        </label>

        <label>
          Password {isEdit ? '(leave blank to keep current)' : '(min 8)'}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={!isEdit}
            minLength={isEdit ? undefined : 8}
          />
        </label>

        {isEdit ? (
          <label>
            Status
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as 'active' | 'inactive')
              }
            >
              <option value="active">active</option>
              <option value="inactive">inactive</option>
            </select>
          </label>
        ) : null}

        {error ? <p className="error">{error}</p> : null}

        <button type="submit" disabled={loading}>
          {loading ? 'Saving…' : 'Save'}
        </button>
      </form>
    </section>
  );
}
