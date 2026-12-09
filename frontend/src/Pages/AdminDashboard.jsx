
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('adminToken');

        if (!token) {
            navigate('/admin-login');
            return;
        }

        fetch('http://localhost:5000/api/admin/dashboard', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(async (response) => {
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to load dashboard');
                }

                setStats(data);
            })
            .catch((error) => {
                toast.error(error.message);
                navigate('/admin-login');
            })
            .finally(() => setLoading(false));
    }, [navigate]);

    function handleLogout() {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        navigate('/admin-login');
        toast.success('Logged out successfully');
    }

    if (loading) {
        return <h2>Loading Dashboard...</h2>;
    }

    if (!stats) return null;

    const cards = [
        { title: 'Freelancers', value: stats.TotalFreelancers },
        { title: 'Clients', value: stats.TotalClients },
        { title: 'Projects', value: stats.TotalProjects },
        { title: 'AI Services', value: stats.TotalServices },
        { title: 'AI Skills', value: stats.TotalSkills },
        { title: 'Proposals', value: stats.TotalProposals }
    ];

    return (
        <div className="admin-dashboard">

            <div className="admin-dashboard-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Welcome to the platform management panel.</p>
                </div>

                <button className="admin-logout-btn" onClick={handleLogout}>
                    Logout
                </button>
            </div>

            <div className="admin-stats-grid">
                {cards.map((card) => (
                    <div className="admin-stat-card" key={card.title}>
                        <h3>{card.title}</h3>
                        <h2>{card.value}</h2>
                    </div>
                ))}
            </div>

            {/* Admin Management Buttons */}
            <div className="admin-management-section">
                <h2>Management</h2>

                <div className="admin-management-buttons">

                    <button onClick={() => navigate('/admin-services')} >
                        Manage AI Services
                    </button>

                    <button onClick={() => navigate('/admin-skills')}>
                        Manage AI Skills
                    </button>

                    <button onClick={() => navigate('/admin-users')}>
                        Manage Users
                    </button>

                    <button onClick={() => navigate('/admin-activity-logs')}>
                       Admin Activity Logs
                    </button>

                </div>
            </div>

        </div>
    );
}
