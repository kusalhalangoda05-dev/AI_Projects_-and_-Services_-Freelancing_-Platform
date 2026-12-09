
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminUsers.css';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');

    // EDIT USER STATES
    const [selectedUser, setSelectedUser] = useState(null);
    const [editForm, setEditForm] = useState({
        FullName: '',
        Email: '',
        CompanyName: '',
        Bio: ''
    });
    const [saving, setSaving] = useState(false);
    const [editMessage, setEditMessage] = useState('');

    // DELETE USER STATE
    const [deletingUserID, setDeletingUserID] = useState(null);

    const navigate = useNavigate();

    // FETCH USERS
    const fetchUsers = async () => {
        try {
            setError('');

            const token = localStorage.getItem('adminToken');

            const response = await fetch(
                'http://localhost:5000/api/admin/users',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Failed to load users');
            }

            const data = await response.json();
            setUsers(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // USER COUNTS
    const clients = users.filter(
        user => user.UserType === 'Client'
    );

    const freelancers = users.filter(
        user => user.UserType === 'Freelancer'
    );

    // SEARCH AND FILTER
    const filteredUsers = users.filter(user => {
        const matchesSearch =
            (user.FullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.Email || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchesType =
            filterType === 'All' || user.UserType === filterType;

        return matchesSearch && matchesType;
    });

    const filteredClients = filteredUsers.filter(
        user => user.UserType === 'Client'
    );

    const filteredFreelancers = filteredUsers.filter(
        user => user.UserType === 'Freelancer'
    );

    // OPEN EDIT FORM
    const handleEdit = (user) => {
        setSelectedUser(user);

        setEditForm({
            FullName: user.FullName || '',
            Email: user.Email || '',
            CompanyName: user.CompanyName || '',
            Bio: user.Bio || ''
        });

        setEditMessage('');
    };

    // UPDATE FORM VALUES
    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setEditForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // UPDATE USER
    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setEditMessage('');

            const token = localStorage.getItem('adminToken');
            const userType = selectedUser.UserType.toLowerCase();

            const response = await fetch(
                `http://localhost:5000/api/admin/users/${userType}/${selectedUser.UserID}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        FullName: editForm.FullName,
                        Email: editForm.Email,
                        CompanyName: editForm.CompanyName,
                        Bio: editForm.Bio
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update user');
            }

            setEditMessage('User updated successfully!');

            await fetchUsers();

            setTimeout(() => {
                setSelectedUser(null);
            }, 1000);

        } catch (err) {
            setEditMessage(err.message);
        } finally {
            setSaving(false);
        }
    };

    // DELETE USER
    const handleDelete = async (user) => {
        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${user.FullName}? This action cannot be undone.`
        );

        if (!confirmDelete) return;

        try {
            setDeletingUserID(user.UserID);

            const token = localStorage.getItem('adminToken');
            const userType = user.UserType.toLowerCase();

            const response = await fetch(
                `http://localhost:5000/api/admin/users/${userType}/${user.UserID}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to delete user');
            }

            alert('User deleted successfully!');

            await fetchUsers();

        } catch (err) {
            alert(err.message);
        } finally {
            setDeletingUserID(null);
        }
    };

    return (
        <div className="admin-users">

            {/* HEADER */}
            <div className="admin-users-header">
                <div>
                    <h1>Manage Users</h1>
                    <p>View all registered clients and freelancers</p>
                </div>

                <button onClick={() => navigate('/admin-dashboard')}>
                    Back to Dashboard
                </button>
            </div>

            {/* SUMMARY */}
            <div className="users-summary">

                <div className="user-summary-card">
                    <h3>Total Users</h3>
                    <p>{users.length}</p>
                </div>

                <div className="user-summary-card">
                    <h3>Total Clients</h3>
                    <p>{clients.length}</p>
                </div>

                <div className="user-summary-card">
                    <h3>Total Freelancers</h3>
                    <p>{freelancers.length}</p>
                </div>

            </div>

            {/* SEARCH AND FILTER */}
            <div className="users-controls">

                <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                >
                    <option value="All">All Users</option>
                    <option value="Client">Clients</option>
                    <option value="Freelancer">Freelancers</option>
                </select>

            </div>

            {/* USERS TABLES */}
            {loading ? (
                <p>Loading users...</p>
            ) : error ? (
                <p className="users-error">{error}</p>
            ) : (
                <>

                    {/* CLIENTS TABLE */}
                    {(filterType === 'All' || filterType === 'Client') && (
                        <div className="users-table-container">

                            <div className="users-table-header">
                                <h2>Clients</h2>
                                <span>
                                    {filteredClients.length} Registered Clients
                                </span>
                            </div>

                            <table className="users-table">
                                <thead>
                                    <tr>
                                        <th>Client ID</th>
                                        <th>Full Name</th>
                                        <th>Email</th>
                                        <th>Company Name</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredClients.map((user, index) => (
                                        <tr key={`client-${user.UserID}-${index}`}>
                                            <td>{user.UserID}</td>
                                            <td>{user.FullName}</td>
                                            <td>{user.Email}</td>
                                            <td>{user.CompanyName || '-'}</td>
                                            <td>
                                                <div className="user-action-buttons">
                                                    <button
                                                        className="edit-user-btn"
                                                        onClick={() => handleEdit(user)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="delete-user-btn"
                                                        onClick={() => handleDelete(user)}
                                                        disabled={deletingUserID === user.UserID}
                                                    >
                                                        {deletingUserID === user.UserID
                                                            ? 'Deleting...'
                                                            : 'Delete'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredClients.length === 0 && (
                                <p className="empty-users">No clients found.</p>
                            )}

                        </div>
                    )}

                    {/* FREELANCERS TABLE */}
                    {(filterType === 'All' || filterType === 'Freelancer') && (
                        <div className="users-table-container freelancers-table">

                            <div className="users-table-header">
                                <h2>Freelancers</h2>
                                <span>
                                    {filteredFreelancers.length} Registered Freelancers
                                </span>
                            </div>

                            <table className="users-table">
                                <thead>
                                    <tr>
                                        <th>Freelancer ID</th>
                                        <th>Full Name</th>
                                        <th>Email</th>
                                        <th>Bio</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredFreelancers.map((user, index) => (
                                        <tr key={`freelancer-${user.UserID}-${index}`}>
                                            <td>{user.UserID}</td>
                                            <td>{user.FullName}</td>
                                            <td>{user.Email}</td>
                                            <td>{user.Bio || '-'}</td>
                                            <td>
                                                <div className="user-action-buttons">
                                                    <button
                                                        className="edit-user-btn"
                                                        onClick={() => handleEdit(user)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="delete-user-btn"
                                                        onClick={() => handleDelete(user)}
                                                        disabled={deletingUserID === user.UserID}
                                                    >
                                                        {deletingUserID === user.UserID
                                                            ? 'Deleting...'
                                                            : 'Delete'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredFreelancers.length === 0 && (
                                <p className="empty-users">No freelancers found.</p>
                            )}

                        </div>
                    )}

                </>
            )}

            {/* EDIT USER MODAL */}
            {selectedUser && (
                <div className="edit-user-overlay">
                    <div className="edit-user-modal">

                        <h2>Edit {selectedUser.UserType}</h2>
                        <p>Update user information</p>

                        <form onSubmit={handleUpdate}>

                            <label>Full Name</label>
                            <input
                                type="text"
                                name="FullName"
                                value={editForm.FullName}
                                onChange={handleInputChange}
                                required
                            />

                            <label>Email</label>
                            <input
                                type="email"
                                name="Email"
                                value={editForm.Email}
                                onChange={handleInputChange}
                                required
                            />

                            {selectedUser.UserType === 'Client' && (
                                <>
                                    <label>Company Name</label>
                                    <input
                                        type="text"
                                        name="CompanyName"
                                        value={editForm.CompanyName}
                                        onChange={handleInputChange}
                                    />
                                </>
                            )}

                            {selectedUser.UserType === 'Freelancer' && (
                                <>
                                    <label>Bio</label>
                                    <textarea
                                        name="Bio"
                                        value={editForm.Bio}
                                        onChange={handleInputChange}
                                        rows="4"
                                    />
                                </>
                            )}

                            {editMessage && (
                                <p className="edit-user-message">
                                    {editMessage}
                                </p>
                            )}

                            <div className="edit-user-actions">

                                <button
                                    type="button"
                                    onClick={() => setSelectedUser(null)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button type="submit" disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}
