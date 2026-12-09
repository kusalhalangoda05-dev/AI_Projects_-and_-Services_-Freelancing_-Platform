
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Projects.css'

export default function Projects() {

  const navigate = useNavigate()

  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('http://localhost:5000/api/projects')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch projects')
        }
        return response.json()
      })
      .then((data) => {
        setProjects(data)
      })
      .catch((error) => {
        console.log(error)
        setError('Unable to load projects')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  function handleViewDetails(project) {
    navigate('/project-details', {
      state: { project }
    })
  }

  return (
    <div className="projects-page">

      <div className="projects-header">
        <h1>Explore Projects</h1>
        <p>Find exciting AI projects and showcase your skills.</p>
      </div>

      {loading && <p>Loading projects...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && projects.length === 0 && (
        <p>No projects available.</p>
      )}

      <div className="projects-grid">

        {projects.map((project) => (
          <div className="project-item" key={project.ProjectID}>

            <span className="project-category">
              {project.Status || 'OPEN'}
            </span>

            <h2>{project.ProjectTitle}</h2>

            <p>
              {project.Description || 'No description available.'}
            </p>

            <div className="project-bottom">
              <strong>
                {project.Budget
                  ? `Rs. ${project.Budget}`
                  : 'Budget not specified'}
              </strong>

              <button onClick={() => handleViewDetails(project)}>
                View Details
              </button>
            </div>

            {project.Deadline && (
              <p>
                Deadline: {String(project.Deadline).slice(0, 10)}
              </p>
            )}

          </div>
        ))}

      </div>

    </div>
  )
}
