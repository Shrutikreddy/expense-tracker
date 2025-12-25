import { useState, useEffect } from 'react';
import { getExpenses, addExpense, updateExpense, deleteExpense, getCategoryData } from '../api';
import PieChart from './PieChart';

const Dashboard = ({ onLogout }) => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ category: '', amount: '', comments: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const categoryOptions = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Health', 'Other'];

  const loadData = async () => {
    try {
      const expRes = await getExpenses();
      setExpenses(expRes.data);
      
      const catRes = await getCategoryData();
      setCategories(catRes.data || []);
    } catch (err) {
      setError('Failed to load data');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await updateExpense(editingId, formData);
        setEditingId(null);
      } else {
        await addExpense(formData);
      }
      setFormData({ category: '', amount: '', comments: '' });
      loadData(); // Refresh both table and chart
    } catch (err) {
      setError('Operation failed');
    }
  };

  const handleEdit = (exp) => {
    setFormData({ category: exp.category, amount: exp.amount, comments: exp.comments || '' });
    setEditingId(exp._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this expense?')) {
      await deleteExpense(id);
      loadData();
    }
  };

  return (
    <div className="min-vh-100 py-5">
      <div className="container">
        <div className="app-header">
          <h1 className="app-title">Expense Tracker</h1>
          <p className="text-muted">Track and visualize your spending</p>
        </div>

        <div className="dashboard-container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>My Expenses</h2>
            <button className="btn btn-outline-danger btn-lg" onClick={onLogout}>Logout</button>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="card shadow mb-5 p-4">
            <h4 className="text-primary mb-4">{editingId ? 'Edit Expense' : 'Add New Expense'}</h4>
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-4">
                <select className="form-select" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required>
                  <option value="">Select Category</option>
                  {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <input type="number" className="form-control" placeholder="Amount ₹" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required min="1" />
              </div>
              <div className="col-md-3">
                <input type="text" className="form-control" placeholder="Comments (optional)" value={formData.comments} onChange={e => setFormData({...formData, comments: e.target.value})} />
              </div>
              <div className="col-md-2 d-flex align-items-end">
                <button type="submit" className="btn btn-primary w-100">{editingId ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>

          <div className="row mb-5">
            <div className="col-lg-8 mx-auto">
              <div className="card shadow p-4">
                <PieChart categoryData={categories} />
              </div>
            </div>
          </div>

          <div className="card shadow">
            <div className="card-body">
              <h4>Expense History</h4>
              {expenses.length === 0 ? (
                <p className="text-center text-muted py-5 fs-5">No expenses yet — add one above!</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Comments</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.map(exp => (
                        <tr key={exp._id}>
                          <td><strong>{exp.category}</strong></td>
                          <td><span className="badge bg-primary">₹{exp.amount}</span></td>
                          <td>{exp.comments || '-'} </td>
                          <td>{new Date(exp.createdAt).toLocaleDateString()}</td>
                          <td>
                            <button className="btn btn-sm btn-warning me-2" onClick={() => handleEdit(exp)}>Edit</button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(exp._id)}>Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;