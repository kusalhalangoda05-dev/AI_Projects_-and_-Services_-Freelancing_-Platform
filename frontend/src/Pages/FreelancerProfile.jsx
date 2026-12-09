
import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import './FreelancerProfile.css'

export default function FreelancerProfile() {

    const { freelancerID } = useParams()
    const navigate = useNavigate()
    const fileInputRef = useRef(null)

    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)

    const [completedProjects, setCompletedProjects] = useState([])
    const [loadingProjects, setLoadingProjects] = useState(true)

    const [isEditingBio, setIsEditingBio] = useState(false)
    const [bioText, setBioText] = useState('')
    const [savingBio, setSavingBio] = useState(false)

    const [uploadingPicture, setUploadingPicture] = useState(false)

    // Get logged-in user
    const currentUser = JSON.parse(
        localStorage.getItem('user') || 'null'
    )

    // Check whether freelancer is viewing their own profile
    const isOwnProfile =
        currentUser?.accountType === 'freelancer' &&
        Number(currentUser?.id) === Number(freelancerID)


    // Load Freelancer Profile
    useEffect(() => {

        fetch(`http://localhost:5000/api/freelancers/${freelancerID}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load profile')
                }
                return response.json()
            })
            .then(data => {
                setProfile(data)
                setBioText(data[0]?.Bio || '')
            })
            .catch(error => {
                console.error(error)
                toast.error('Unable to load freelancer profile')
            })
            .finally(() => {
                setLoading(false)
            })

    }, [freelancerID])


    // Load Completed Projects
    useEffect(() => {

        async function loadCompletedProjects() {

            try {

                const response = await fetch(
                    `http://localhost:5000/api/freelancers/${freelancerID}/completed-projects`
                )

                if (!response.ok) {
                    throw new Error('Failed to load completed projects')
                }

                const data = await response.json()
                setCompletedProjects(data)

            } catch (error) {

                console.error('Completed Projects Error:', error)
                toast.error('Unable to load completed projects')

            } finally {

                setLoadingProjects(false)

            }
        }

        loadCompletedProjects()

    }, [freelancerID])


    // Save Updated Bio
    async function handleSaveBio() {

        try {

            setSavingBio(true)

            const response = await fetch(
                `http://localhost:5000/api/freelancers/${freelancerID}/bio`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({
                        bio: bioText
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update bio')
            }

            setProfile(previousProfile =>
                previousProfile.map(item => ({
                    ...item,
                    Bio: bioText.trim() || null
                }))
            )

            setIsEditingBio(false)
            toast.success('Bio updated successfully!')

        } catch (error) {

            console.error('Bio Update Error:', error)
            toast.error(error.message || 'Unable to update bio')

        } finally {

            setSavingBio(false)

        }
    }


    // Cancel Bio Editing
    function handleCancelBio() {
        setBioText(profile[0]?.Bio || '')
        setIsEditingBio(false)
    }


    // Upload Profile Picture
    async function handlePictureUpload(event) {

        const file = event.target.files?.[0]

        if (!file) return

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ]

        if (!allowedTypes.includes(file.type)) {
            toast.error('Please select a JPG, PNG or WEBP image')
            event.target.value = ''
            return
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error('Image size must be less than 2MB')
            event.target.value = ''
            return
        }

        try {

            setUploadingPicture(true)

            const formData = new FormData()
            formData.append('profilePicture', file)

            const response = await fetch(
                `http://localhost:5000/api/freelancers/${freelancerID}/profile-picture`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: formData
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Picture upload failed')
            }

            const imagePath = data.imageUrl.startsWith('http')
                ? new URL(data.imageUrl).pathname
                : data.imageUrl

            setProfile(previousProfile =>
                previousProfile.map(item => ({
                    ...item,
                    ProfilePicture: imagePath
                }))
            )

            toast.success('Profile picture uploaded successfully!')

        } catch (error) {

            console.error('Profile Picture Upload Error:', error)
            toast.error(error.message || 'Unable to upload picture')

        } finally {

            setUploadingPicture(false)

            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }

        }
    }


    // Loading Profile
    if (loading) {
        return (
            <div className="profile-message">
                Loading profile...
            </div>
        )
    }


    // Freelancer Not Found
    if (!profile || profile.length === 0) {
        return (
            <div className="profile-message">
                <h2>Freelancer Not Found</h2>
                <button onClick={() => navigate(-1)}>
                    Go Back
                </button>
            </div>
        )
    }


    const freelancer = profile[0]
    const skills = profile.filter(item => item.SkillID !== null)

    const profileImage = freelancer.ProfilePicture
        ? `http://localhost:5000${freelancer.ProfilePicture}`
        : null


    return (

        <div className="freelancer-profile-page">

            <button
                className="profile-back-btn"
                onClick={() => navigate(-1)}
            >
                ← Back
            </button>


            <div className="freelancer-profile-card">

                {/* Profile Avatar */}
                <div className="profile-avatar">

                    {profileImage ? (

                        <img
                            src={profileImage}
                            alt={`${freelancer.FullName} profile`}
                        />

                    ) : (

                        freelancer.FullName.charAt(0).toUpperCase()

                    )}

                </div>


                {/* Profile Picture Upload - Own Profile Only */}
                {isOwnProfile && (

                    <div className="profile-picture-upload">

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            ref={fileInputRef}
                            onChange={handlePictureUpload}
                            hidden
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploadingPicture}
                        >
                            {uploadingPicture
                                ? 'Uploading...'
                                : '📷 Change Profile Picture'}
                        </button>

                        <p>JPG, PNG or WEBP (Maximum 2MB)</p>

                    </div>

                )}


                <h1>{freelancer.FullName}</h1>

                <p className="profile-role">
                    Freelancer
                </p>


                {/* Freelancer Statistics */}
                <div className="profile-stats">

                    <div className="profile-stat-card">
                        <h3>⭐ Average Rating</h3>

                        <p>
                            {freelancer.AverageRating !== null
                                ? Number(freelancer.AverageRating).toFixed(2)
                                : 'No ratings yet'}
                        </p>
                    </div>


                    <div className="profile-stat-card">
                        <h3>💬 Total Reviews</h3>

                        <p>
                            {freelancer.TotalReviews}
                        </p>
                    </div>


                    <div className="profile-stat-card">
                        <h3>✓ Completed Projects</h3>

                        <p>
                            {freelancer.CompletedProjects}
                        </p>
                    </div>

                </div>


                {/* Freelancer Bio */}
                <div className="profile-bio">

                    <h3>About</h3>

                    {isEditingBio && isOwnProfile ? (

                        <div className="bio-edit-container">

                            <textarea
                                value={bioText}
                                onChange={e => setBioText(e.target.value)}
                                placeholder="Write something about yourself..."
                                maxLength={1000}
                                rows={5}
                            />

                            <p>{bioText.length}/1000 characters</p>

                            <div className="bio-edit-buttons">

                                <button
                                    onClick={handleSaveBio}
                                    disabled={savingBio}
                                >
                                    {savingBio ? 'Saving...' : 'Save'}
                                </button>

                                <button
                                    onClick={handleCancelBio}
                                    disabled={savingBio}
                                >
                                    Cancel
                                </button>

                            </div>

                        </div>

                    ) : (

                        <div>

                            <p>
                                {freelancer.Bio || 'No bio available.'}
                            </p>

                            {/* Edit Bio Button - Own Profile Only */}
                            {isOwnProfile && (
                                <button
                                    className="edit-bio-btn"
                                    onClick={() => setIsEditingBio(true)}
                                >
                                    ✏️ Edit Bio
                                </button>
                            )}

                        </div>

                    )}

                </div>


                {/* Freelancer Skills */}
                <div className="profile-skills">

                    <h3>Skills</h3>

                    {skills.length > 0 ? (

                        <div className="profile-skill-list">

                            {skills.map(skill => (

                                <div
                                    className="profile-skill-item"
                                    key={skill.SkillID}
                                >

                                    <h4>{skill.SkillName}</h4>

                                    <p>{skill.SkillDescription}</p>

                                </div>

                            ))}

                        </div>

                    ) : (

                        <p>No skills added yet.</p>

                    )}

                </div>


                {/* Completed Projects History */}
                <div className="completed-projects-history">

                    <h3>Completed Projects History</h3>

                    {loadingProjects ? (

                        <p>Loading completed projects...</p>

                    ) : completedProjects.length > 0 ? (

                        <div className="completed-project-list">

                            {completedProjects.map(project => (

                                <div
                                    className="completed-project-card"
                                    key={project.ProjectID}
                                >

                                    <h4>{project.ProjectTitle}</h4>

                                    <p>{project.Description}</p>

                                    <p>
                                        <strong>Budget:</strong> Rs. {Number(project.Budget).toLocaleString('en-LK')}
                                    </p>

                                    <p>
                                        <strong>Assigned Date:</strong> {
                                            project.AssignedDate
                                                ? new Date(project.AssignedDate).toLocaleDateString()
                                                : 'N/A'
                                        }
                                    </p>

                                    <p>
                                        <strong>Deadline:</strong> {
                                            project.Deadline
                                                ? new Date(project.Deadline).toLocaleDateString()
                                                : 'N/A'
                                        }
                                    </p>

                                    <span className="completed-project-status">
                                        {project.Status}
                                    </span>

                                </div>

                            ))}

                        </div>

                    ) : (

                        <p>No completed projects yet.</p>

                    )}

                </div>

            </div>

        </div>

    )
}
