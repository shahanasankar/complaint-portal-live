import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth, roleHome } from '../context/AuthContext';

const features = [
  { t: 'Submit & Track', d: 'Register complaints and follow their status from Pending to Resolved.' },
  { t: 'Chat with Your Agent', d: 'Message the assigned agent for updates without leaving the platform.' },
  { t: 'Transparent Oversight', d: 'Admins assign agents and monitor performance across the system.' },
];

const steps = [
  'Create an account and file your complaint',
  'An admin assigns a dedicated agent',
  'Track progress and chat for updates',
  'Rate the resolution once it is closed',
];

const Home = () => {
  const { user } = useAuth();
  return (
    <>
      <section className="hero-section">
        <div className="container text-center py-5">
          <h1 className="display-5 fw-bold mb-3">Online Complaint Registration &amp; Management</h1>
          <p className="lead mb-4 mx-auto" style={{ maxWidth: 640 }}>
            A transparent way for citizens, agents and administrators to register, track and resolve
            complaints efficiently.
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            {user ? (
              <Link to={roleHome(user.role)} className="btn btn-amber btn-lg">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-amber btn-lg">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-outline-light btn-lg">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="container py-5">
        <div className="row g-4">
          {features.map((f) => (
            <div className="col-md-4" key={f.t}>
              <div className="civic-card h-100">
                <h5 className="mb-2">{f.t}</h5>
                <p className="mb-0 text-muted">{f.d}</p>
              </div>
            </div>
          ))}
        </div>

        <h4 className="text-center mt-5 mb-4">How it works</h4>
        <div className="row g-3">
          {steps.map((s, i) => (
            <div className="col-6 col-lg-3" key={s}>
              <div className="step-card">
                <div className="step-num">{i + 1}</div>
                <p className="mb-0">{s}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};

export default Home;
