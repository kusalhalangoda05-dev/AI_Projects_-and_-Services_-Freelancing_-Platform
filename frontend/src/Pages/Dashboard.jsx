
import { Link } from 'react-router-dom'
import NotificationBell from '../Components/NotificationBell'
import './Dashboard.css'

export default function Dashboard() {

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2>AI Freelance</h2>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/proposals">Proposals</Link>
          <Link to="/assignments">Assignments</Link>
          <Link to="/payments">Payments</Link>
          <Link to="/reviews">Reviews</Link>
          <Link to="/admin-login">Admin Login</Link>
        </nav>
      </aside>

      <main className="dashboard-content">

        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome to your AI Freelancing Platform</p>
          </div>

          <NotificationBell />
        </div>

        <div className="dashboard-grid">

          <Link to="/projects" className="dashboard-card">
            <h3>Total Projects</h3>
            <h2>12</h2>
          </Link>

          <Link to="/proposals" className="dashboard-card">
            <h3>Total Proposals</h3>
            <h2>08</h2>
          </Link>

          <Link to="/assignments" className="dashboard-card">
            <h3>Active Assignments</h3>
            <h2>05</h2>
          </Link>

          <Link to="/payments" className="dashboard-card">
            <h3>Total Payments</h3>
            <h2>Rs. 45,000</h2>
          </Link>

          <Link to="/reviews" className="dashboard-card">
            <h3>Reviews</h3>
            <h2>10</h2>
          </Link>

        </div>
      </main>

    </div>
  )
}
