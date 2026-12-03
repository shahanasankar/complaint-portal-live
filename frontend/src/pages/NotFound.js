import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="container text-center py-5">
    <h1 className="display-4">404</h1>
    <p>That page doesn&apos;t exist.</p>
    <Link to="/" className="btn btn-amber">Go Home</Link>
  </div>
);

export default NotFound;
