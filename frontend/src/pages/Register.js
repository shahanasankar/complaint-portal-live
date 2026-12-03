import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth, roleHome } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await register(form.name, form.email, form.password, form.role);
    if (res.success) {
      toast.success('Account created');
      navigate(roleHome(res.user.role));
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 440 }}>
      <div className="civic-card">
        <h3 className="mb-4 text-center">Create Account</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input name="name" className="form-control" value={form.name} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input type="password" name="password" className="form-control" value={form.password} onChange={handleChange} minLength={6} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Register as</label>
            <select name="role" className="form-select" value={form.role} onChange={handleChange}>
              <option value="user">Citizen</option>
              <option value="agent">Agent</option>
            </select>
          </div>
          <button type="submit" className="btn btn-amber w-100" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="text-center mt-3 mb-0">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
