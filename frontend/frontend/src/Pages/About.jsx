
import './About.css'

export default function About() {
  return (
    <div className="about-page">

      <section className="about-hero">
        <h1>About <span>AI Freelance</span></h1>

        <p>
          Connecting talented AI freelancers with clients
          to create innovative digital solutions.
        </p>
      </section>

      <section className="about-content">
        <div className="about-card">
          <h2>Our Mission</h2>
          <p>
            Our mission is to create a platform where clients
            can find skilled AI professionals and freelancers
            can showcase their talents.
          </p>
        </div>

        <div className="about-card">
          <h2>Our Vision</h2>
          <p>
            We aim to become a trusted platform for AI projects
            and services, connecting talent with opportunities.
          </p>
        </div>
      </section>

      <section className="about-features">
        <h2>Why Choose Us?</h2>

        <div className="features-grid">
          <div className="feature-item">
            <h3>Skilled Freelancers</h3>
            <p>Discover talented AI professionals.</p>
          </div>

          <div className="feature-item">
            <h3>Quality Projects</h3>
            <p>Explore innovative AI opportunities.</p>
          </div>

          <div className="feature-item">
            <h3>Easy Management</h3>
            <p>Manage projects and proposals in one place.</p>
          </div>
        </div>
      </section>

    </div>
  )
}
