import { useNavigate, Link } from 'react-router-dom'
import './App.css'

function  Home() {
  const navigate = useNavigate()

  return (
    <div className="home">

      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="logo">AI Freelance</div>

        <div className="nav-links">
           <Link to="/">Home</Link>
           <Link to="/projects">Projects</Link>
          <Link to="/services">Services</Link>
           <Link to="/about">About</Link>
        </div>

         <div className="nav-buttons">
              <button className="login-btn"onClick={() => navigate('/login')}>Login</button>
              <button className="login-btn" onClick={() => navigate('/admin-login')}>Admin</button>
              <button className="register-btn" onClick={() => navigate('/register')}>Register</button>
         </div>

      </nav>

      
      <section className="hero" id="home">
        <h1>
          Find the Best <span>AI Experts</span> for Your Projects
        </h1>

        <p>
          Connect with talented AI freelancers, explore innovative
          services, and bring your ideas to life.
        </p>

        <button onClick={() => navigate('/projects')}> Explore Projects</button>
      </section>

      
      <section className="projects" id="projects">
        <h2>Featured Projects</h2>
        <p>Explore the latest AI opportunities</p>

        <div className="project-container">

          <div className="project-card">
            <h3>AI Chatbot Development</h3>
            <p>Develop an intelligent chatbot for customer support.</p>
            <span>Machine Learning</span>
          </div>

          <div className="project-card">
            <h3>Image Recognition System</h3>
            <p>Build an AI system to identify objects in images.</p>
            <span>Computer Vision</span>
          </div>

          <div className="project-card">
            <h3>Data Analysis Project</h3>
            <p>Analyze business data using AI technologies.</p>
            <span>Data Science</span>
          </div>

        </div>
      </section>


        <footer className="footer">
             <h3>AI Freelance</h3>
             <p>Connecting AI Talent with Global Opportunities.</p>
            <p>© 2026 AI Freelance Platform. All rights reserved.</p>
        </footer>



    </div>
  )
}

export default  Home
