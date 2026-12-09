
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import Home from './Home'
import Login from './Pages/Login.jsx'
import Register from './Pages/Register.jsx'
import Dashboard from './Pages/Dashboard.jsx'
import Projects from './Pages/Projects.jsx'
import ProjectDetails from './Pages/ProjectDetails.jsx'
import Proposals from './Pages/Proposals.jsx'
import Assignments from './Pages/Assignments.jsx'
import Payments from './Pages/Payments.jsx'
import Reviews from './Pages/Reviews.jsx'
import ReviewForm from './Pages/ReviewForm.jsx'
import Services from './Pages/Services.jsx'
import About from './Pages/About.jsx'
import FreelancerDashboard from './Pages/FreelancerDashboard'
import ClientDashboard from './Pages/ClientDashboard'
import PaymentSuccess from './Pages/PaymentSuccess.jsx'
import FreelancerProfile from './Pages/FreelancerProfile.jsx'
import AdminLogin from './Pages/AdminLogin.jsx'
import AdminDashboard from './Pages/AdminDashboard.jsx'
import AdminServices from './Pages/AdminServices.jsx'
import AdminSkills from './Pages/AdminSkills.jsx'
import AdminUsers from './Pages/AdminUsers.jsx'
import AdminActivityLogs from './Pages/AdminActivityLogs.jsx'
import FreelancerServices from './Pages/FreelancerServices.jsx'

function App() {
  return (
    <BrowserRouter>

      <Toaster position="top-right" />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/project-details" element={<ProjectDetails />} />
        <Route path="/proposals" element={<Proposals />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/review-form" element={<ReviewForm />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<About />} />

        <Route path="/freelancer-dashboard" element={<FreelancerDashboard />} />
        <Route path="/freelancer-services" element={<FreelancerServices />} />
        <Route path="/client-dashboard" element={<ClientDashboard />} />

        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/freelancer-profile/:freelancerID" element={<FreelancerProfile />} />

        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-services" element={<AdminServices />} />
        <Route path="/admin-skills" element={<AdminSkills />} />
        <Route path="/admin-users" element={<AdminUsers />} />
        <Route path="/admin-activity-logs" element={<AdminActivityLogs />} />
      </Routes>

    </BrowserRouter>
  )
}

export default App
