
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import './Login.css'

export default function Login() {

  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleLogin(e) {
    e.preventDefault()

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message)
      }

      // Save login information
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      // Display logged-in user details in Console
      console.log('Logged User:', data.user)

      toast.success(data.message)

      if (data.user.accountType === 'freelancer') {
        navigate('/freelancer-dashboard')
      } else {
        navigate('/client-dashboard')
      }

    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="login-page">

      <div className="login-card">

        <h1>Welcome Back</h1>
        <p>Login to your AI Freelance account</p>

        <form onSubmit={handleLogin}>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>

        </form>

        <p className="register-text">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

      </div>

    </div>
  )
}
