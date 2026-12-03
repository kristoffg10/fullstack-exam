import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminsApi } from '../api';

/**
 * Create (POST /admins) or edit (GET + PATCH /admins/:id) an admin.
 * Validation mirrors backend AdminDto / UpdateAdminDto.
 */
export function AdminForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Prefill fields when editing an existing admin.
  useEffect(() => {
    if (!isEdit || !id) return;
    void (async () => {
      try {
        const admin = await adminsApi.get(Number(id));
        setName(admin.name);
        setEmail(admin.email);
        setRole(admin.role);
        setStatus(admin.status);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load admin');
      }
    })();
  }, [id, isEdit]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isEdit && id) {
        // Password is optional on update — omit when left blank.
        await adminsApi.update(Number(id), {
          name,
          email,
          role,
          status,
          ...(password ? { password } : {}),
        });
      } else {
        await adminsApi.create({ name, email, role, password });
      }
      navigate('/admins');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>{isEdit ? 'Edit admin' : 'New admin'}</h1>
        <Link to="/admins">Back to list</Link>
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

        {/* Status is only meaningful on update (create always starts as active). */}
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
