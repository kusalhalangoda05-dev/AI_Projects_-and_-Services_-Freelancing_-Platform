
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import './Register.css'

export default function Register() {

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    accountType: ''
  })

  const [availableSkills, setAvailableSkills] = useState([])
  const [selectedSkills, setSelectedSkills] = useState([])
  const [loadingSkills, setLoadingSkills] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Fetch Available Skills
  useEffect(() => {

    async function fetchSkills() {

      try {

        setLoadingSkills(true)

        const response = await fetch(
          'http://localhost:5000/api/auth/skills'
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load skills')
        }

        setAvailableSkills(data)

      } catch (error) {

        toast.error(error.message)

      } finally {

        setLoadingSkills(false)

      }

    }

    fetchSkills()

  }, [])


  // Handle Skill Selection
  function handleSkillChange(skillID) {

    setSelectedSkills((previousSkills) => {

      if (previousSkills.includes(skillID)) {

        return previousSkills.filter(
          id => id !== skillID
        )

      }

      return [...previousSkills, skillID]

    })

  }


  // Handle Registration
  async function handleRegister(e) {

    e.preventDefault()

    if (
      formData.accountType === 'freelancer' &&
      selectedSkills.length === 0
    ) {

      toast.error('Please select at least one skill')
      return

    }

    try {

      setSubmitting(true)

      const response = await fetch(
        'http://localhost:5000/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...formData,
            skills: formData.accountType === 'freelancer'
              ? selectedSkills
              : []
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed')
      }

      toast.success(data.message)

      setFormData({
        fullName: '',
        email: '',
        password: '',
        accountType: ''
      })

      setSelectedSkills([])

    } catch (error) {

      toast.error(error.message)

    } finally {

      setSubmitting(false)

    }

  }


  return (

    <div className="register-page">

      <div className="register-card">

        <h1>Create Account</h1>

        <p>Join our AI Freelance Platform</p>


        <form onSubmit={handleRegister}>

          {/* Full Name */}
          <label>Full Name</label>

          <input
            type="text"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChange={(e) =>
              setFormData({
                ...formData,
                fullName: e.target.value
              })
            }
            required
          />


          {/* Email */}
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={(e) =>
              setFormData({
                ...formData,
                email: e.target.value
              })
            }
            required
          />


          {/* Password */}
          <label>Password</label>

          <input
            type="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={(e) =>
              setFormData({
                ...formData,
                password: e.target.value
              })
            }
            required
          />


          {/* Account Type */}
          <label>Account Type</label>

          <select
            value={formData.accountType}
            onChange={(e) => {

              setFormData({
                ...formData,
                accountType: e.target.value
              })

              setSelectedSkills([])

            }}
            required
          >

            <option value="">Select account type</option>

            <option value="freelancer">
              Freelancer
            </option>

            <option value="client">
              Client
            </option>

          </select>


          {/* Freelancer Skills */}
          {formData.accountType === 'freelancer' && (

            <div className="register-skills-section">

              <label>Select Your Skills</label>

              <p>
                Choose the skills that describe your expertise.
              </p>

              {loadingSkills ? (

                <p>Loading available skills...</p>

              ) : (

                <div className="register-skills-list">

                  {availableSkills.map((skill) => (

                    <label
                      className="register-skill-option"
                      key={skill.SkillID}
                    >

                      <input
                        type="checkbox"
                        checked={selectedSkills.includes(skill.SkillID)}
                        onChange={() =>
                          handleSkillChange(skill.SkillID)
                        }
                      />

                      <span>{skill.SkillName}</span>

                    </label>

                  ))}

                </div>

              )}

              <small>
                {selectedSkills.length} skill(s) selected
              </small>

            </div>

          )}


          <button type="submit" disabled={submitting || loadingSkills}>

            {submitting ? 'Creating Account...' : 'Create Account'}

          </button>

        </form>


        <p className="login-text">

          Already have an account? <Link to="/login">Login</Link>

        </p>

      </div>

    </div>

  )

}
