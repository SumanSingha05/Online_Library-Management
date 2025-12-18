import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <div className="logo">
          <span className="logo-text">LibraryHub</span>
        </div>
        <div className="nav-links">
          <Link to="/login" className="nav-link">Sign In</Link>
          <Link to="/signup" className="nav-btn">Get Started</Link>
        </div>
      </nav>

      <main className="landing-hero">
        <div className="hero-content">
          <span className="hero-badge">Library Management System</span>
          <h1>Streamline Your Library Operations</h1>
          <p>
            A comprehensive digital solution for managing book inventories, 
            tracking issues, and serving students with efficiency and ease.
          </p>
          <div className="hero-buttons">
            <Link to="/signup" className="btn-primary-landing">Create Account</Link>
            <Link to="/login" className="btn-secondary-landing">Sign In</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-number">1000+</span>
              <span className="stat-label">Books Managed</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">500+</span>
              <span className="stat-label">Active Users</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">99%</span>
              <span className="stat-label">Uptime</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Access</span>
            </div>
          </div>
        </div>
      </main>

      <section className="features">
        <div className="section-header">
          <h2>Core Features</h2>
          <p>Everything you need to manage your library efficiently</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-number">01</div>
            <h3>Book Management</h3>
            <p>Add, edit, and organize your entire book collection with comprehensive cataloging tools.</p>
          </div>
          <div className="feature-card">
            <div className="feature-number">02</div>
            <h3>Search & Discovery</h3>
            <p>Powerful search functionality allows students to find books by title, author, or availability.</p>
          </div>
          <div className="feature-card">
            <div className="feature-number">03</div>
            <h3>Issue Management</h3>
            <p>Streamlined book issue requests with librarian approval workflow and tracking.</p>
          </div>
          <div className="feature-card">
            <div className="feature-number">04</div>
            <h3>History & Records</h3>
            <p>Complete audit trail of all transactions with detailed history in user profiles.</p>
          </div>
        </div>
      </section>

      <section className="roles-section">
        <div className="section-header">
          <h2>Designed for Everyone</h2>
          <p>Tailored experiences for librarians and students</p>
        </div>
        <div className="roles-grid">
          <div className="role-card">
            <h3>For Librarians</h3>
            <p className="role-desc">Complete administrative control over library operations</p>
            <ul>
              <li>Add and manage book inventory</li>
              <li>Process issue requests</li>
              <li>Track book availability</li>
              <li>Manage student records</li>
            </ul>
          </div>
          <div className="role-card">
            <h3>For Students</h3>
            <p className="role-desc">Easy access to library resources and services</p>
            <ul>
              <li>Browse available books</li>
              <li>Submit issue requests</li>
              <li>View borrowing history</li>
              <li>Track request status</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to Get Started?</h2>
        <p>Join LibraryHub today and transform your library management experience.</p>
        <Link to="/signup" className="btn-primary-landing">Create Your Account</Link>
      </section>

      <footer className="landing-footer">
        <div className="footer-content">
          <span className="footer-logo">LibraryHub</span>
          <p>© 2024 LibraryHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
