
import './Services.css'

export default function Services() {

  const services = [
    {
      id: 1,
      title: 'AI Chatbot Development',
      description: 'Build intelligent chatbots for business customer support.',
      category: 'Natural Language Processing'
    },
    {
      id: 2,
      title: 'Machine Learning',
      description: 'Develop smart machine learning solutions using data.',
      category: 'Machine Learning'
    },
    {
      id: 3,
      title: 'Computer Vision',
      description: 'Create AI systems that analyze and recognize images.',
      category: 'Computer Vision'
    },
    {
      id: 4,
      title: 'Data Science',
      description: 'Analyze data and discover useful business insights.',
      category: 'Data Analytics'
    },
    {
      id: 5,
      title: 'AI Model Development',
      description: 'Develop custom AI models for different business needs.',
      category: 'Artificial Intelligence'
    },
    {
      id: 6,
      title: 'AI Automation',
      description: 'Automate repetitive business tasks using AI technology.',
      category: 'Automation'
    }
  ]

  return (
    <div className="services-page">
      <div className="services-header">
        <h1>Our AI Services</h1>
        <p>Discover AI solutions offered by talented freelancers.</p>
      </div>

      <div className="services-grid">
        {services.map((service) => (
          <div className="service-card" key={service.id}>
            <span>{service.category}</span>
            <h2>{service.title}</h2>
            <p>{service.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
