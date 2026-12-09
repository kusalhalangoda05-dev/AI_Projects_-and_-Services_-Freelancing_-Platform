
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import './AdminServices.css';

export default function AdminServices() {
    const navigate = useNavigate();

    const [services, setServices] = useState([]);
    const [serviceName, setServiceName] = useState('');
    const [description, setDescription] = useState('');
    const [editingID, setEditingID] = useState(null);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem('adminToken');

    async function fetchServices() {
        try {
            const response = await fetch(
                'http://localhost:5000/api/admin/services',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to load services');
            }

            setServices(data);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!token) {
            navigate('/admin-login');
            return;
        }

        fetchServices();
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();

        const trimmedName = serviceName.trim();
        const trimmedDescription = description.trim();

        if (!trimmedName) {
            toast.error('Please enter a service name');
            return;
        }

        const url = editingID
            ? `http://localhost:5000/api/admin/services/${editingID}`
            : 'http://localhost:5000/api/admin/services';

        // Updated API request body
        const requestBody = {
            ServiceName: trimmedName,
            Description: trimmedDescription
        };

        console.log('Sending service data:', requestBody);

        try {
            const response = await fetch(url, {
                method: editingID ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(requestBody)
            });

            const data = await response.json();

            console.log('Backend response:', data);

            if (!response.ok) {
                throw new Error(data.message || 'Operation failed');
            }

            toast.success(
                editingID ? 'Service updated!' : 'Service added!'
            );

            setServiceName('');
            setDescription('');
            setEditingID(null);

            await fetchServices();

        } catch (error) {
            console.error('Service Error:', error);
            toast.error(error.message);
        }
    }

    function handleEdit(service) {
        setEditingID(service.ServiceID);
        setServiceName(service.ServiceName);
        setDescription(service.Description || '');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    async function handleDelete(serviceID) {
        if (!window.confirm('Are you sure you want to delete this service?')) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/services/${serviceID}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Delete failed');
            }

            toast.success('Service deleted!');
            await fetchServices();

        } catch (error) {
            toast.error(error.message);
        }
    }

    function cancelEdit() {
        setEditingID(null);
        setServiceName('');
        setDescription('');
    }

    if (loading) {
        return <h2>Loading services...</h2>;
    }

    return (
        <div className="admin-services-page">

            <div className="admin-services-header">
                <h1>Manage AI Services</h1>

                <button
                    className="admin-back-btn"
                    onClick={() => navigate('/admin-dashboard')}
                >
                    Back to Dashboard
                </button>
            </div>

            <form
                className="admin-service-form"
                onSubmit={handleSubmit}
            >
                <h2>
                    {editingID ? 'Edit Service' : 'Add New Service'}
                </h2>

                <input
                    type="text"
                    placeholder="Service Name"
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    required
                />

                <textarea
                    placeholder="Service Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <button type="submit">
                    {editingID ? 'Update Service' : 'Add Service'}
                </button>

                {editingID && (
                    <button
                        type="button"
                        className="admin-cancel-btn"
                        onClick={cancelEdit}
                    >
                        Cancel
                    </button>
                )}
            </form>

            <h2>Available Services ({services.length})</h2>

            <div className="admin-services-grid">
                {services.map((service) => (
                    <div
                        className="admin-service-card"
                        key={service.ServiceID}
                    >
                        <h3>{service.ServiceName}</h3>
                        <p>{service.Description}</p>

                        <button
                            className="admin-edit-btn"
                            onClick={() => handleEdit(service)}
                        >
                            Edit
                        </button>

                        <button
                            className="admin-delete-btn"
                            onClick={() => handleDelete(service.ServiceID)}
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>

        </div>
    );
}
