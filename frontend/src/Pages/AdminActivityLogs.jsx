
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminActivityLogs.css';

export default function AdminActivityLogs() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('ALL');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        fetchActivities();
    }, []);

    async function fetchActivities() {
        try {
            setLoading(true);
            setError('');

            const token = localStorage.getItem('adminToken');

            const response = await fetch(
                'http://localhost:5000/api/admin/activity-logs',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Failed to load activity logs');
            }

            const data = await response.json();
            setActivities(data);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    // Search, Filter and Date Range
    const filteredActivities = activities.filter((activity) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            activity.Description.toLowerCase().includes(search) ||
            activity.ActionType.toLowerCase().includes(search) ||
            String(activity.AdminID).includes(search);

        const matchesFilter =
            filterType === 'ALL' ||
            activity.ActionType === filterType;

        const activityDate = new Date(activity.CreatedAt)
            .toISOString()
            .split('T')[0];

        const matchesStartDate =
            !startDate || activityDate >= startDate;

        const matchesEndDate =
            !endDate || activityDate <= endDate;

        return matchesSearch &&
            matchesFilter &&
            matchesStartDate &&
            matchesEndDate;
    });

    return (
        <div className="activity-page">

            <div className="activity-header">
                <div>
                    <h1>Admin Activity Logs</h1>
                    <p>Monitor all administrator activities</p>
                </div>

                <button
                    onClick={() => navigate('/admin-dashboard')}
                    className="activity-back-btn"
                >
                    Back to Dashboard
                </button>
            </div>

            <div className="activity-summary">
                <h3>Total Activities</h3>
                <h2>{activities.length}</h2>
            </div>

            {/* Search and Filter */}
            <div className="activity-controls">

                <input
                    type="text"
                    placeholder="Search description, action or admin ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                >
                    <option value="ALL">All Activities</option>
                    <option value="ADD SERVICE">Add Service</option>
                    <option value="UPDATE SERVICE">Update Service</option>
                    <option value="DELETE SERVICE">Delete Service</option>
                    <option value="ADD SKILL">Add Skill</option>
                    <option value="UPDATE SKILL">Update Skill</option>
                    <option value="DELETE SKILL">Delete Skill</option>
                    <option value="UPDATE USER">Update User</option>
                    <option value="DELETE USER">Delete User</option>
                </select>

                {/* Start Date */}
                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    title="Start Date"
                />

                {/* End Date */}
                <input
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(e) => setEndDate(e.target.value)}
                    title="End Date"
                />

                {/* Clear Filters */}
                <button
                    onClick={() => {
                        setSearchTerm('');
                        setFilterType('ALL');
                        setStartDate('');
                        setEndDate('');
                    }}
                >
                    Clear
                </button>

            </div>

            <div className="activity-table-container">

                {loading ? (
                    <p>Loading activity logs...</p>
                ) : error ? (
                    <p className="activity-error">{error}</p>
                ) : filteredActivities.length === 0 ? (
                    <p>No matching activities found.</p>
                ) : (

                    <table className="activity-table">
                        <thead>
                            <tr>
                                <th>Activity ID</th>
                                <th>Admin ID</th>
                                <th>Action Type</th>
                                <th>Description</th>
                                <th>Date & Time</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredActivities.map((activity) => (
                                <tr key={activity.ActivityID}>
                                    <td>{activity.ActivityID}</td>
                                    <td>{activity.AdminID}</td>
                                    <td>
                                        <span className="activity-action">
                                            {activity.ActionType}
                                        </span>
                                    </td>
                                    <td>{activity.Description}</td>
                                    <td>
                                        {new Date(activity.CreatedAt).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                )}

            </div>

        </div>
    );
}
