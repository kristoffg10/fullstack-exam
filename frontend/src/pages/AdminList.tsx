import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminsApi } from '../api';
import type { Admin } from '../api';

/**
 * Lists all admins (GET /admins) with edit links and delete actions.
 */
export function AdminList() {
  const [rows, setRows] = useState<Admin[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError('');
    try {
      setRows(await adminsApi.list());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admins');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleDelete(id: number) {
    if (!confirm(`Delete admin #${id}?`)) return;
    try {
      await adminsApi.remove(id);
      setRows((prev) => prev.filter((row) => row.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>Admins</h1>
        <Link className="button" to="/admins/new">
          Add admin
        </Link>
      </div>

      {error ? <p className="error">{error}</p> : null}
      {loading ? <p>Loading…</p> : null}

      {!loading && rows.length === 0 ? (
        <p className="muted">No admins yet.</p>
      ) : null}

      {rows.length > 0 ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.role}</td>
                  <td>{row.status}</td>
                  <td className="actions">
                    <Link to={`/admins/${row.id}/edit`}>Edit</Link>
                    <button type="button" onClick={() => void handleDelete(row.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
