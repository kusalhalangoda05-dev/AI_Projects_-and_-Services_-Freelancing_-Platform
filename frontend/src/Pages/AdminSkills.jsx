
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import './AdminSkills.css';

export default function AdminSkills() {
    const navigate = useNavigate();

    const [skills, setSkills] = useState([]);
    const [skillName, setSkillName] = useState('');
    const [editingID, setEditingID] = useState(null);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem('adminToken');

    async function fetchSkills() {
        try {
            const response = await fetch(
                'http://localhost:5000/api/admin/skills',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to load skills');
            }

            setSkills(data);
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

        fetchSkills();
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();

        const trimmedName = skillName.trim();

        if (!trimmedName) {
            toast.error('Please enter a skill name');
            return;
        }

        const url = editingID
            ? `http://localhost:5000/api/admin/skills/${editingID}`
            : 'http://localhost:5000/api/admin/skills';

        const requestBody = {
            SkillName: trimmedName
        };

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

            if (!response.ok) {
                throw new Error(data.message || 'Operation failed');
            }

            toast.success(
                editingID ? 'Skill updated!' : 'Skill added!'
            );

            setSkillName('');
            setEditingID(null);

            await fetchSkills();

        } catch (error) {
            toast.error(error.message);
        }
    }

    function handleEdit(skill) {
        setEditingID(skill.SkillID);
        setSkillName(skill.SkillName);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    async function handleDelete(skillID) {
        if (!window.confirm('Are you sure you want to delete this skill?')) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/skills/${skillID}`,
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

            toast.success('Skill deleted!');
            await fetchSkills();

        } catch (error) {
            toast.error(error.message);
        }
    }

    function cancelEdit() {
        setEditingID(null);
        setSkillName('');
    }

    if (loading) {
        return <h2>Loading skills...</h2>;
    }

    return (
        <div className="admin-skills-page">

            <div className="admin-skills-header">
                <h1>Manage AI Skills</h1>

                <button
                    className="admin-back-btn"
                    onClick={() => navigate('/admin-dashboard')}
                >
                    Back to Dashboard
                </button>
            </div>

            <form
                className="admin-skill-form"
                onSubmit={handleSubmit}
            >
                <h2>
                    {editingID ? 'Edit Skill' : 'Add New Skill'}
                </h2>

                <input
                    type="text"
                    placeholder="Skill Name"
                    value={skillName}
                    onChange={(e) => setSkillName(e.target.value)}
                    required
                />

                <button type="submit">
                    {editingID ? 'Update Skill' : 'Add Skill'}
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

            <h2>Available Skills ({skills.length})</h2>

            <div className="admin-skills-grid">
                {skills.map((skill) => (
                    <div
                        className="admin-skill-card"
                        key={skill.SkillID}
                    >
                        <h3>{skill.SkillName}</h3>

                        <button
                            className="admin-edit-btn"
                            onClick={() => handleEdit(skill)}
                        >
                            Edit
                        </button>

                        <button
                            className="admin-delete-btn"
                            onClick={() => handleDelete(skill.SkillID)}
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>

        </div>
    );
}
