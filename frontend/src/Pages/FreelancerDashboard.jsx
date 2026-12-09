
import { useNavigate, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import NotificationBell from '../Components/NotificationBell'
import './style.css'

export default function FreelancerDashboard() {

  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const [stats, setStats] = useState({
    totalProposals: 0,
    pendingProposals: 0,
    activeAssignments: 0,
    completedAssignments: 0
  })

  const [loadingStats, setLoadingStats] = useState(true)

  const [totalEarnings, setTotalEarnings] = useState(0)
  const [loadingEarnings, setLoadingEarnings] = useState(true)

  const [recentPayments, setRecentPayments] = useState([])

  // Recent Projects States
  const [recentProjects, setRecentProjects] = useState([])
  const [loadingProjects, setLoadingProjects] = useState(true)

  // Load Freelancer Statistics
  useEffect(() => {

    if (!user?.id) {
      setLoadingStats(false)
      return
    }

    async function loadStatistics() {
      try {

        const response = await fetch(
          `http://localhost:5000/api/freelancer-dashboard/${user.id}`
        )

        if (!response.ok) {
          throw new Error('Failed to load freelancer statistics')
        }

        const data = await response.json()

        setStats({
          totalProposals: data.totalProposals ?? 0,
          pendingProposals: data.pendingProposals ?? 0,
          activeAssignments: data.activeAssignments ?? 0,
          completedAssignments: data.completedAssignments ?? 0
        })

      } catch (error) {

        console.log('Freelancer Statistics Error:', error)
        toast.error('Unable to load dashboard statistics')

      } finally {
        setLoadingStats(false)
      }
    }

    loadStatistics()

  }, [user?.id])


  // Load Freelancer Earnings and Recent Payments
  useEffect(() => {

    if (!user?.id) {
      setLoadingEarnings(false)
      return
    }

    async function loadEarnings() {
      try {

        const response = await fetch(
          `http://localhost:5000/api/payments/${user.id}`
        )

        if (!response.ok) {
          throw new Error('Failed to load earnings')
        }

        const data = await response.json()

        const paidPayments = data.filter(payment =>
          String(payment.PaymentStatus).toUpperCase() === 'PAID'
        )

        const paidTotal = paidPayments.reduce(
          (total, payment) =>
            total + Number(payment.Amount || 0),
          0
        )

        setTotalEarnings(paidTotal)

        const latestPayments = [...paidPayments]
          .sort((a, b) =>
            new Date(b.PaymentDate) - new Date(a.PaymentDate)
          )
          .slice(0, 3)

        setRecentPayments(latestPayments)

      } catch (error) {

        console.log('Earnings Error:', error)
        toast.error('Unable to load payment details')

      } finally {
        setLoadingEarnings(false)
      }
    }

    loadEarnings()

  }, [user?.id])


  // Load Recent Projects with Required AI Skills
  useEffect(() => {

    async function loadRecentProjects() {
      try {

        const response = await fetch(
          'http://localhost:5000/api/projects'
        )

        if (!response.ok) {
          throw new Error('Failed to load projects')
        }

        const data = await response.json()

        const openProjects = data
          .filter(project =>
            String(project.Status).toUpperCase() === 'OPEN'
          )
          .slice(0, 3)

        setRecentProjects(openProjects)

      } catch (error) {

        console.log('Recent Projects Error:', error)
        toast.error('Unable to load recent projects')

      } finally {
        setLoadingProjects(false)
      }
    }

    loadRecentProjects()

  }, [])


  // Logout
  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }


  // View Project Details
  function handleViewDetails(project) {
    navigate('/project-details', {
      state: { project }
    })
  }


  return (
    <div className="freelancer-dashboard">

      {/* Sidebar */}
      <aside className="freelancer-sidebar">

        <h2>AI Freelance</h2>

        <Link to="/freelancer-dashboard">Dashboard</Link>

        {user?.id && (
          <Link to={`/freelancer-profile/${user.id}`}>
            My Profile
          </Link>
        )}

        <Link to="/projects">Explore Projects</Link>
        <Link to="/proposals">My Proposals</Link>
        <Link to="/assignments">My Assignments</Link>
        <Link to="/payments">Payments</Link>

        {/* Freelancer Service Management */}
        <Link to="/freelancer-services">My Services</Link>

        <Link to="/reviews">Reviews</Link>
        <Link to="/about">About</Link>

      </aside>


      {/* Main Content */}
      <main className="freelancer-main">

        {/* Header */}
        <header className="freelancer-header">

          <div>
            <h1>Welcome, {user?.fullName || 'Freelancer'}!</h1>
            <p>Here is your freelancing overview.</p>
          </div>

          <div className="client-header-actions">

            <NotificationBell />

            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>

          </div>

        </header>


        {/* Statistics */}
        <section className="freelancer-stats">

          <div className="stat-card">
            <h3>Total Proposals</h3>
            <h1>{loadingStats ? '...' : stats.totalProposals}</h1>
          </div>

          <div className="stat-card">
            <h3>Total Earnings</h3>
            <h1>
              {loadingEarnings
                ? '...'
                : `Rs. ${totalEarnings.toLocaleString('en-LK')}`}
            </h1>
          </div>

          <div className="stat-card">
            <h3>Pending Proposals</h3>
            <h1>{loadingStats ? '...' : stats.pendingProposals}</h1>
          </div>

          <div className="stat-card">
            <h3>Active Assignments</h3>
            <h1>{loadingStats ? '...' : stats.activeAssignments}</h1>
          </div>

          <div className="stat-card">
            <h3>Completed Assignments</h3>
            <h1>{loadingStats ? '...' : stats.completedAssignments}</h1>
          </div>

        </section>


        {/* Recent Payments */}
        <section className="recent-projects">

          <h2>Recent Payments</h2>

          {loadingEarnings ? (

            <p>Loading recent payments...</p>

          ) : recentPayments.length === 0 ? (

            <p>No recent payments found.</p>

          ) : (

            recentPayments.map(payment => (

              <div key={payment.PaymentID} className="payment-item">

                <h3>{payment.ProjectTitle}</h3>

                <p>
                  Amount: Rs. {Number(payment.Amount).toLocaleString('en-LK')}
                </p>

                <p>
                  Date: {payment.PaymentDate
                    ? new Date(payment.PaymentDate).toLocaleDateString()
                    : 'N/A'}
                </p>

                <span className="payment-status paid">
                  PAID
                </span>

              </div>

            ))

          )}

          <Link to="/payments">
            View All Payments →
          </Link>

        </section>


        {/* Recent Projects with Required AI Skills */}
        <section className="recent-projects">

          <h2>Recent Projects</h2>

          <p>
            Explore available AI projects and find new opportunities.
          </p>

          {loadingProjects ? (

            <p>Loading projects...</p>

          ) : recentProjects.length === 0 ? (

            <p>No open projects available right now.</p>

          ) : (

            <div className="freelancer-recent-projects-list">

              {recentProjects.map(project => (

                <div
                  key={project.ProjectID}
                  className="freelancer-recent-project-card"
                >

                  <h3>{project.ProjectTitle}</h3>

                  <p>
                    {project.Description || 'No description available.'}
                  </p>

                  <div className="freelancer-project-skills">

                    <strong>Required AI Skills:</strong>

                    {project.RequiredSkills?.length > 0 ? (

                      <div className="required-skills-list">

                        {project.RequiredSkills.map(skill => (

                          <span
                            key={skill.SkillID}
                            className="required-skill-tag"
                          >
                            {skill.SkillName}
                          </span>

                        ))}

                      </div>

                    ) : (

                      <p>No required skills specified.</p>

                    )}

                  </div>

                  <p>
                    Budget: {project.Budget
                      ? `Rs. ${Number(project.Budget).toLocaleString('en-LK')}`
                      : 'Not specified'}
                  </p>

                  <button
                    onClick={() => handleViewDetails(project)}
                  >
                    View Details →
                  </button>

                </div>

              ))}

            </div>

          )}

          <Link to="/projects">
            Explore All Projects →
          </Link>

        </section>

      </main>

    </div>
  )
}
