
import { useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

export default function ProjectDetails() {

  const location = useLocation()
  const navigate = useNavigate()

  const project = location.state?.project

  const [proposedAmount, setProposedAmount] = useState('')
  const [coverLetter, setCoverLetter] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Freelancer Recommendation States
  const [recommendations, setRecommendations] = useState([])
  const [loadingRecommendations, setLoadingRecommendations] = useState(false)
  const [recommendationError, setRecommendationError] = useState('')
  // Freelancer Filter and Sort States
  const [sortBy, setSortBy] = useState('score')
  const [filterBy, setFilterBy] = useState('all')

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  // Filter and Sort Freelancer Recommendations
const filteredRecommendations = recommendations
  .filter((freelancer) => {
    if (filterBy === 'top') {
      return Number(freelancer.RecommendationScore) >= 50
    }

    return true
  })
  .sort((a, b) => {
    if (sortBy === 'rating') {
      return Number(b.AverageRating) - Number(a.AverageRating)
    }

    if (sortBy === 'skills') {
      return Number(b.MatchPercentage) - Number(a.MatchPercentage)
    }

    return Number(b.RecommendationScore) - Number(a.RecommendationScore)
  })

  // Fetch Freelancer Recommendations
  useEffect(() => {

    if (!project?.ProjectID || user?.accountType !== 'client') {
      return
    }

    async function fetchRecommendations() {

      try {

        setLoadingRecommendations(true)
        setRecommendationError('')

        const response = await fetch(
          `http://localhost:5000/api/recommendations/${project.ProjectID}`
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || 'Failed to load recommendations'
          )
        }

        setRecommendations(data)

      } catch (error) {

        console.log('Recommendation Error:', error)
        setRecommendationError(error.message)

      } finally {

        setLoadingRecommendations(false)

      }
    }

    fetchRecommendations()

  }, [project?.ProjectID, user?.accountType])


  if (!project) {

    return (
      <div className="projects-page">

        <div className="project-details-container">

          <h2>Project Not Found</h2>

          <button onClick={() => navigate('/projects')}>
            Back to Projects
          </button>

        </div>

      </div>
    )
  }


  // Submit Proposal
  async function handleProposal(e) {

    e.preventDefault()

    if (!user) {
      toast.error('Please login first')
      navigate('/login')
      return
    }

    if (user.accountType !== 'freelancer') {
      toast.error('Only freelancers can submit proposals')
      return
    }

    if (!proposedAmount || Number(proposedAmount) <= 0) {
      toast.error('Please enter a valid proposed amount')
      return
    }

    try {

      setSubmitting(true)

      const response = await fetch(
        'http://localhost:5000/api/proposals',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            projectID: project.ProjectID,
            freelancerID: user.id,
            proposedAmount: Number(proposedAmount),
            coverLetter
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Proposal submission failed')
      }

      toast.success('Proposal submitted successfully!')

      setProposedAmount('')
      setCoverLetter('')

    } catch (error) {

      console.log(error)
      toast.error(error.message)

    } finally {

      setSubmitting(false)

    }
  }


  return (

    <div className="projects-page">

      {/* Project Header */}
      <div className="projects-header">

        <button
          className="back-btn"
          onClick={() => navigate('/projects')}
        >
          ← Back to Projects
        </button>

        <h1>{project.ProjectTitle}</h1>

        <p>Explore the project details and submit your proposal.</p>

      </div>


      <div className="project-details-container">

        {/* Project Details */}
        <div className="project-details-card">

          <div className="details-top">

            <span className="project-category">
              {project.Status || 'OPEN'}
            </span>

            <span className="details-label">
              AI Freelance Project
            </span>

          </div>

          <h2>Project Description</h2>

          <p className="details-description">
            {project.Description || 'No description available.'}
          </p>

          {/* Required AI Skills */}
<div className="project-required-skills">

  <h2>Required AI Skills</h2>

  {project.RequiredSkills && project.RequiredSkills.length > 0 ? (

    <div className="required-skills-list">

      {project.RequiredSkills.map((skill) => (

        <span
          className="required-skill-tag"
          key={skill.SkillID} >
          {skill.SkillName}
        </span>

      ))}

    </div>

  ) : (

    <p>No required skills specified.</p>

  )}

</div>

          <div className="details-info">

            <div className="info-box">

              <span>Project Budget</span>

              <h3>
                {project.Budget
                  ? `Rs. ${project.Budget}`
                  : 'Not specified'}
              </h3>

            </div>

            <div className="info-box">

              <span>Project Deadline</span>

              <h3>
                {project.Deadline
                  ? String(project.Deadline).slice(0, 10)
                  : 'Not specified'}
              </h3>

            </div>

          </div>

        </div>


        {/* Freelancer Recommendations - Client Only */}
        {user?.accountType === 'client' && (

          <div className="recommendations-section">

            <div className="recommendations-heading">

              <span>SMART MATCHING</span>

              <h2>Recommended Freelancers</h2>

              <p>
                Freelancers matched with this project's required skills.
              </p>

            </div>


            {loadingRecommendations && (
              <p>Finding suitable freelancers...</p>
            )}


            {recommendationError && (
              <p>{recommendationError}</p>
            )}


            {!loadingRecommendations &&
              !recommendationError &&
              recommendations.length === 0 && (

                <p>
                  No matching freelancers found for this project.
                </p>

              )}
           {/* Freelancer Filter and Sort Controls */}
           <div className="recommendation-controls">

              <div className="filter-control">
                  <label>Filter Freelancers</label>

                <select  value={filterBy}onChange={(e) => setFilterBy(e.target.value)} >
                  <option value="all">All Freelancers</option>
                  <option value="top">Top Matches (50%+ Score)</option>
               </select>
             </div>

             <div className="sort-control">
                <label>Sort By</label>

               <select value={sortBy}onChange={(e) => setSortBy(e.target.value)}>
                 <option value="score">Highest Recommendation Score</option>
                 <option value="rating">Highest Rating</option>
                 <option value="skills">Highest Skill Match</option>
               </select>
             </div>

            </div>



            <div className="recommendations-list">

              {filteredRecommendations.map((freelancer, index) => (

                <div className="recommendation-card"key={freelancer.FreelancerID}>

                  {/* Freelancer Name and Top Match Badge */}
                  <div className="recommendation-card-header">

                    <h3>{freelancer.FullName}</h3>

                    {index === 0 && (
                      <span className="top-match-badge">
                        TOP MATCH
                      </span>
                    )}

                  </div>


                  <p>
                    {freelancer.Bio || 'No bio available'}
                  </p>


                  {/* Skill Match */}
                  <div className="match-details">

                    <span>
                      Matched Skills: {freelancer.MatchedSkills}
                    </span>

                    <strong>
                      {freelancer.MatchPercentage}% Skill Match
                    </strong>

                  </div>


                  {/* Recommendation Statistics */}
                  <div className="recommendation-stats">

                    <div>
                      <span>⭐ Average Rating</span>
                      <strong>
                        {Number(freelancer.AverageRating).toFixed(2)} / 5
                      </strong>
                    </div>

                    <div>
                      <span>Completed Projects</span>
                      <strong>
                        {freelancer.CompletedProjects}
                      </strong>
                    </div>

                    <div>
                      <span>Recommendation Score</span>
                      <strong>
                        {freelancer.RecommendationScore} / 100
                      </strong>
                    </div>

                  </div>


                  {/* Recommendation Score Progress Bar */}
                  <div className="score-progress-section">

                    <div className="score-progress-heading">
                      <span>Overall Recommendation Score</span>

                      <strong>
                        {Number(freelancer.RecommendationScore).toFixed(2)}%
                      </strong>
                    </div>

                    <div className="score-progress-track">

                      <div
                        className="score-progress-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, Number(freelancer.RecommendationScore) || 0)
                          )}%`
                        }}
                      />

                    </div>

                  </div>


                  {/* View Freelancer Profile Button */}
                  <button className="view-profile-btn"onClick={() =>navigate(`/freelancer-profile/${freelancer.FreelancerID}`)}>
                    View Profile →
                  </button>

                </div>

              ))}

            </div>

          </div>

        )}


        {/* Freelancer Proposal Form */}
        {user?.accountType === 'freelancer' && (

          <div className="proposal-form">

            <div className="proposal-heading">

              <div>

                <span className="proposal-subtitle">
                  APPLICATION
                </span>

                <h2>Submit Your Proposal</h2>

                <p>
                  Tell the client why you are the right person for this project.
                </p>

              </div>

            </div>


            <form onSubmit={handleProposal}>

              <label>Proposed Amount (Rs.)</label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter your proposed amount"
                value={proposedAmount}
                onChange={(e) => setProposedAmount(e.target.value)}
                required
              />


              <label>Cover Letter</label>

              <textarea
                placeholder="Introduce yourself and explain how you can complete this project..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows="6"
              />


              <div className="proposal-note">
                Make sure your proposed amount matches the work required.
              </div>


              <button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Proposal →'}
              </button>

            </form>

          </div>

        )}


        {/* Login Message */}
        {!user && (

          <div className="proposal-form">

            <h2>Interested in this project?</h2>

            <p>
              Please login as a freelancer to submit a proposal.
            </p>

            <button onClick={() => navigate('/login')}>
              Login to Continue
            </button>

          </div>

        )}

      </div>

    </div>

  )
}
