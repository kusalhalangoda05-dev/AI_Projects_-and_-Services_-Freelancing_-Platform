
import './style.css'
import { useNavigate, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import NotificationBell from '../Components/NotificationBell'

export default function ClientDashboard() {

  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [projectTitle, setProjectTitle] = useState('')
  const [description, setDescription] = useState('')
  const [budget, setBudget] = useState('')
  const [deadline, setDeadline] = useState('')

  // Project Requirement Skills
  const [skills, setSkills] = useState([])
  const [selectedSkills, setSelectedSkills] = useState([])
  const [loadingSkills, setLoadingSkills] = useState(true)

  // Dashboard Statistics
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    receivedProposals: 0,
    completedProjects: 0
  })

  const [loadingStats, setLoadingStats] = useState(true)

  // Project Deliveries
  const [deliveries, setDeliveries] = useState([])
  const [loadingDeliveries, setLoadingDeliveries] = useState(true)

  // Delivery Review States
  const [reviewingID, setReviewingID] = useState(null)
  const [revisionSubmissionID, setRevisionSubmissionID] = useState(null)
  const [clientFeedback, setClientFeedback] = useState('')
  const [selectedDelivery, setSelectedDelivery] = useState(null)


  // Load Available AI Skills
  useEffect(() => {

    async function loadSkills() {
      try {

        const response = await fetch(
          'http://localhost:5000/api/skills'
        )

        if (!response.ok) {
          throw new Error('Failed to load AI skills')
        }

        const data = await response.json()
        setSkills(data)

      } catch (error) {

        console.log('Skills Loading Error:', error)
        toast.error('Unable to load AI skills')

      } finally {
        setLoadingSkills(false)
      }
    }

    loadSkills()

  }, [])


  // Load Client Project Deliveries
  useEffect(() => {

    if (!user?.id) {
      setLoadingDeliveries(false)
      return
    }

    async function loadDeliveries() {
      try {

        const response = await fetch(
          `http://localhost:5000/api/client-assignment-submissions/${user.id}`
        )

        if (!response.ok) {
          throw new Error('Failed to load project deliveries')
        }

        const data = await response.json()
        setDeliveries(data)

      } catch (error) {

        console.log('Delivery Loading Error:', error)
        toast.error('Unable to load project deliveries')

      } finally {
        setLoadingDeliveries(false)
      }
    }

    loadDeliveries()

  }, [user?.id])


  // Load Dashboard Statistics
  useEffect(() => {

    if (!user?.id) {
      setLoadingStats(false)
      return
    }

    async function loadStatistics() {
      try {

        const response = await fetch(
          `http://localhost:5000/api/client-dashboard/${user.id}`
        )

        if (!response.ok) {
          throw new Error('Failed to load dashboard statistics')
        }

        const data = await response.json()

        setStats({
          totalProjects: data.totalProjects ?? 0,
          activeProjects: data.activeProjects ?? 0,
          receivedProposals: data.receivedProposals ?? 0,
          completedProjects: data.completedProjects ?? 0
        })

      } catch (error) {

        console.log('Statistics Error:', error)
        toast.error('Unable to load dashboard statistics')

      } finally {
        setLoadingStats(false)
      }
    }

    loadStatistics()

  }, [user?.id])


  // Review Project Delivery
  async function handleDeliveryReview(submissionID, status) {

    if (!user?.id) {
      toast.error('Please login as a client')
      return
    }

    if (reviewingID !== null) return

    if (status === 'REVISION_REQUESTED' && !clientFeedback.trim()) {
      toast.error('Please enter revision feedback')
      return
    }

    try {

      setReviewingID(submissionID)

      const response = await fetch(
        `http://localhost:5000/api/assignment-submissions/${submissionID}/review`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            clientID: user.id,
            status,
            clientFeedback
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Review failed')
      }

      toast.success(data.message)

      // Close modal
      setSelectedDelivery(null)
      setRevisionSubmissionID(null)
      setClientFeedback('')

      // Refresh deliveries
      const refreshResponse = await fetch(
        `http://localhost:5000/api/client-assignment-submissions/${user.id}`
      )

      if (refreshResponse.ok) {
        const updatedDeliveries = await refreshResponse.json()
        setDeliveries(updatedDeliveries)
      }

      // Refresh dashboard statistics
      const statsResponse = await fetch(
        `http://localhost:5000/api/client-dashboard/${user.id}`
      )

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()

        setStats({
          totalProjects: statsData.totalProjects ?? 0,
          activeProjects: statsData.activeProjects ?? 0,
          receivedProposals: statsData.receivedProposals ?? 0,
          completedProjects: statsData.completedProjects ?? 0
        })
      }

    } catch (error) {

      console.log('Review Error:', error)
      toast.error(error.message || 'Unable to review delivery')

    } finally {
      setReviewingID(null)
    }
  }


  // Logout
  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }


  // Create Project
  async function handleCreateProject(e) {

    e.preventDefault()

    if (!user) {
      toast.error('Please login first')
      navigate('/login')
      return
    }

    if (!projectTitle.trim()) {
      toast.error('Please enter a project title')
      return
    }

    if (selectedSkills.length === 0) {
      toast.error('Please select at least one required AI skill')
      return
    }

    if (budget && Number(budget) <= 0) {
      toast.error('Please enter a valid budget')
      return
    }

    try {

      setSubmitting(true)

      const response = await fetch(
        'http://localhost:5000/api/projects',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            clientID: user.id,
            projectTitle,
            description,
            budget: budget ? Number(budget) : null,
            deadline: deadline || null,
            requiredSkills: selectedSkills
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Project creation failed')
      }

      toast.success('Project created successfully!')

      setProjectTitle('')
      setDescription('')
      setBudget('')
      setDeadline('')
      setSelectedSkills([])
      setShowForm(false)

      // Refresh dashboard statistics
      const statsResponse = await fetch(
        `http://localhost:5000/api/client-dashboard/${user.id}`
      )

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()

        setStats({
          totalProjects: statsData.totalProjects ?? 0,
          activeProjects: statsData.activeProjects ?? 0,
          receivedProposals: statsData.receivedProposals ?? 0,
          completedProjects: statsData.completedProjects ?? 0
        })
      }

    } catch (error) {

      console.log(error)
      toast.error(error.message || 'Cannot connect to backend server')

    } finally {
      setSubmitting(false)
    }
  }


  return (
    <div className="freelancer-dashboard client-dashboard">

      {/* Sidebar */}
      <aside className="freelancer-sidebar">

        <h2>AI Freelance</h2>

        <Link to="/client-dashboard" className="active-link">
          Dashboard
        </Link>

        <Link to="/projects">My Projects</Link>
        <Link to="/proposals">Received Proposals</Link>
        <Link to="/assignments">Assignments</Link>
        <Link to="/payments">Payments</Link>
        <Link to="/reviews">Reviews</Link>
        <Link to="/review-form">Submit a Review</Link>
        <Link to="/services">AI Services</Link>
        <Link to="/about">About</Link>

      </aside>


      {/* Main Dashboard */}
      <main className="freelancer-main">

        {/* Header */}
        <header className="freelancer-header">

          <div>
            <span className="client-welcome-label">
              CLIENT WORKSPACE
            </span>

            <h1>Welcome, {user?.fullName || 'Client'}!</h1>

            <p>Manage your AI projects and freelancers.</p>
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
            <h3>Total Projects</h3>
            <h1>{loadingStats ? '...' : stats.totalProjects}</h1>
            <p>All created projects</p>
          </div>

          <div className="stat-card">
            <h3>Active Projects</h3>
            <h1>{loadingStats ? '...' : stats.activeProjects}</h1>
            <p>Currently in progress</p>
          </div>

          <div className="stat-card">
            <h3>Received Proposals</h3>
            <h1>{loadingStats ? '...' : stats.receivedProposals}</h1>
            <p>Freelancer applications</p>
          </div>

          <div className="stat-card">
            <h3>Completed Projects</h3>
            <h1>{loadingStats ? '...' : stats.completedProjects}</h1>
            <p>Successfully completed</p>
          </div>

        </section>


        {/* Project Management */}
        <section className="recent-projects client-manage-section">

          <div>
            <span className="client-welcome-label">
              PROJECT MANAGEMENT
            </span>

            <h2>Manage Your Projects</h2>

            <p>
              Create projects, review proposals and find talented freelancers.
            </p>
          </div>

          <div className="client-action-buttons">

            <button
              className="client-create-btn"
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? 'Close Form' : '+ Create New Project'}
            </button>

            <Link to="/projects" className="client-view-btn">
              View Projects →
            </Link>

            <Link to="/review-form" className="client-view-btn">
              Submit a Review →
            </Link>

          </div>

        </section>


        {/* Project Deliveries Section */}
        <section className="recent-projects client-manage-section">

          <div>
            <span className="client-welcome-label">
              FREELANCER SUBMISSIONS
            </span>

            <h2>Project Deliveries</h2>

            <p>
              Review completed work submitted by your freelancers.
            </p>
          </div>

          {loadingDeliveries ? (

            <p>Loading project deliveries...</p>

          ) : deliveries.length === 0 ? (

            <p>No project deliveries submitted yet.</p>

          ) : (

            <div className="delivery-list">

              {deliveries.map((delivery) => (

                <div className="delivery-card" key={delivery.SubmissionID}>

                  <div className="delivery-card-header">

                    <div>
                      <h3>{delivery.DeliveryTitle}</h3>
                      <p>{delivery.ProjectTitle}</p>
                    </div>

                    <span className={`delivery-status ${delivery.SubmissionStatus?.toLowerCase()}`}>
                      {delivery.SubmissionStatus}
                    </span>

                  </div>

                  <div className="delivery-info">

                    <p>
                      <strong>Freelancer:</strong> {delivery.FreelancerName}
                    </p>

                    <p>
                      <strong>Submitted Date:</strong>{' '}
                      {delivery.SubmittedDate
                        ? new Date(delivery.SubmittedDate).toLocaleDateString()
                        : 'N/A'}
                    </p>

                    <p>
                      <strong>Technologies:</strong> {delivery.TechnologiesUsed}
                    </p>

                    <p>
                      <strong>Completed Features:</strong>
                    </p>

                    <p>{delivery.CompletedFeatures}</p>

                    <p>
                      <strong>Delivery Message:</strong>
                    </p>

                    <p>{delivery.DeliveryMessage || 'No message provided.'}</p>

                    {delivery.AdditionalNotes && (
                      <>
                        <p><strong>Additional Notes:</strong></p>
                        <p>{delivery.AdditionalNotes}</p>
                      </>
                    )}

                  </div>

                  <a
                    href={delivery.SubmissionLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="delivery-link"
                  >
                    View Submitted Project →
                  </a>


                  {/* Advanced Delivery Approval Actions */}
                  {delivery.SubmissionStatus === 'SUBMITTED' && (

                    <div className="delivery-review-actions">

                      <button
                        type="button"
                        className="advanced-approve-btn"
                        disabled={reviewingID !== null}
                        onClick={() => setSelectedDelivery(delivery)}
                      >
                        <span className="approve-btn-icon">✓</span>
                        <span>Review & Approve Delivery</span>
                        <span className="approve-btn-arrow">→</span>
                      </button>

                    </div>

                  )}


                  {/* Approved Status */}
                  {delivery.SubmissionStatus === 'APPROVED' && (

                    <div className="delivery-approved-panel">

                      <div className="approved-icon">✓</div>

                      <div>
                        <strong>Delivery Approved</strong>
                        <p>This project delivery has been successfully approved.</p>
                      </div>

                      <span className="approved-badge">COMPLETED</span>

                    </div>

                  )}


                  {/* Revision Status */}
                  {delivery.SubmissionStatus === 'REVISION_REQUESTED' && (

                    <div className="delivery-revision-panel">
                      <strong>Revision Requested</strong>
                      <p>The freelancer needs to update this delivery.</p>
                    </div>

                  )}

                </div>

              ))}

            </div>

          )}

        </section>


        {/* Delivery Approval Modal */}
        {selectedDelivery && (

          <div className="approval-modal-overlay">

            <div className="approval-modal">

              <div className="approval-modal-icon">
                ✓
              </div>

              <span className="client-welcome-label">
                DELIVERY APPROVAL
              </span>

              <h2>Approve Project Delivery?</h2>

              <p>
                Please review the delivery details before confirming approval.
              </p>

              <div className="approval-project-details">

                <div>
                  <span>Project</span>
                  <strong>{selectedDelivery.ProjectTitle}</strong>
                </div>

                <div>
                  <span>Delivery</span>
                  <strong>{selectedDelivery.DeliveryTitle}</strong>
                </div>

                <div>
                  <span>Freelancer</span>
                  <strong>{selectedDelivery.FreelancerName}</strong>
                </div>

              </div>

              <p className="approval-warning">
                Once approved, this assignment will be marked as COMPLETED.
              </p>

              <div className="approval-modal-actions">

                <button
                  type="button"
                  className="approval-cancel-btn"
                  onClick={() => setSelectedDelivery(null)}
                  disabled={reviewingID !== null}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="approval-confirm-btn"
                  disabled={reviewingID !== null}
                  onClick={() => handleDeliveryReview(
                    selectedDelivery.SubmissionID,
                    'APPROVED'
                  )}
                >
                  {reviewingID === selectedDelivery.SubmissionID ? (
                    <>
                      <span className="approval-spinner"></span>
                      Approving...
                    </>
                  ) : (
                    '✓ Confirm Approval'
                  )}
                </button>

              </div>

            </div>

          </div>

        )}


        {/* Create Project Form */}
        {showForm && (

          <section className="client-create-section">

            <div className="client-form-header">

              <div>
                <span className="client-welcome-label">
                  NEW PROJECT
                </span>

                <h2>Create a New Project</h2>

                <p>
                  Provide the details below to publish your project.
                </p>
              </div>

              <div className="client-form-number">
                01
              </div>

            </div>


            <div className="client-form-layout">

              {/* Form */}
              <form
                className="client-project-form"
                onSubmit={handleCreateProject}
              >

                {/* Project Title */}
                <div className="client-field">

                  <label>Project Title *</label>

                  <input
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g. AI Powered E-commerce Website"
                    maxLength="150"
                    required
                  />

                  <small>Maximum 150 characters</small>

                </div>


                {/* Required AI Skills */}
                <div className="client-field">

                  <label>Required AI Skills *</label>

                  {loadingSkills ? (

                    <p>Loading AI skills...</p>

                  ) : skills.length === 0 ? (

                    <p>Unable to load available AI skills.</p>

                  ) : (

                    <div className="project-skill-options">

                      {skills.map((skill) => (

                        <label
                          key={skill.SkillID}
                          className="project-skill-option"
                        >

                          <input
                            type="checkbox"
                            value={skill.SkillID}
                            checked={selectedSkills.includes(skill.SkillID)}
                            onChange={(e) => {

                              const skillID = Number(e.target.value)

                              setSelectedSkills((prev) =>
                                e.target.checked
                                  ? [...prev, skillID]
                                  : prev.filter((id) => id !== skillID)
                              )

                            }}
                          />

                          <span>{skill.SkillName}</span>

                        </label>

                      ))}

                    </div>

                  )}

                  <small>
                    Select one or more AI skills required for your project.
                  </small>

                </div>


                {/* Project Description */}
                <div className="client-field">

                  <label>Project Description</label>

                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your project requirements, goals and expectations..."
                    maxLength="1000"
                    rows="6"
                  />

                  <small>Maximum 1000 characters</small>

                </div>


                {/* Budget and Deadline */}
                <div className="client-form-row">

                  <div className="client-field">

                    <label>Project Budget (Rs.)</label>

                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="Enter budget"
                    />

                  </div>

                  <div className="client-field">

                    <label>Project Deadline</label>

                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                    />

                  </div>

                </div>


                {/* Form Actions */}
                <div className="client-form-actions">

                  <button
                    type="button"
                    className="client-cancel-btn"
                    onClick={() => setShowForm(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="client-submit-btn"
                    disabled={submitting}
                  >
                    {submitting ? 'Creating Project...' : 'Create Project →'}
                  </button>

                </div>

              </form>


              {/* Live Preview */}
              <div className="client-live-preview">

                <span className="client-preview-label">
                  LIVE PREVIEW
                </span>

                <div className="client-preview-card">

                  <div className="client-preview-top">

                    <span className="client-preview-status">
                      OPEN
                    </span>

                    <span>PROJECT</span>

                  </div>

                  <h3>
                    {projectTitle || 'Your Project Title'}
                  </h3>

                  <p>
                    {description || 'Your project description will appear here...'}
                  </p>

                  <div className="client-preview-divider"></div>

                  <div className="client-preview-info">

                    <div>
                      <span>Budget</span>

                      <strong>
                        {budget
                          ? `Rs. ${Number(budget).toLocaleString()}`
                          : 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Deadline</span>

                      <strong>
                        {deadline || 'Not specified'}
                      </strong>
                    </div>

                  </div>

                </div>

                <p className="client-preview-hint">
                  This is a preview of how your project details will appear.
                </p>

              </div>

            </div>

          </section>

        )}

      </main>

    </div>
  )
}
