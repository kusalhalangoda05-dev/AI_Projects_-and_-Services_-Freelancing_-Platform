
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import './Assignments.css'

export default function Assignments() {

    const [assignments, setAssignments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedID, setSelectedID] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    // Delivery Form States
    const [deliveryTitle, setDeliveryTitle] = useState('')
    const [submissionLink, setSubmissionLink] = useState('')
    const [completedFeatures, setCompletedFeatures] = useState('')
    const [technologiesUsed, setTechnologiesUsed] = useState('')
    const [deliveryMessage, setDeliveryMessage] = useState('')
    const [additionalNotes, setAdditionalNotes] = useState('')

    const user = JSON.parse(localStorage.getItem('user') || 'null')

    async function fetchAssignments() {
        try {
            const response = await fetch(
                `http://localhost:5000/api/assignments/${user.id}`
            )

            if (!response.ok) {
                throw new Error('Failed to load assignments')
            }

            const data = await response.json()
            setAssignments(data)

        } catch (error) {
            console.log(error.message)
            setError('Unable to load assignments.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (user?.id && user.accountType?.toLowerCase() === 'freelancer') {
            fetchAssignments()
        } else {
            setError('Please login as a freelancer.')
            setLoading(false)
        }
    }, [user?.id, user?.accountType])

    // Clear Delivery Form
    function clearDeliveryForm() {
        setDeliveryTitle('')
        setSubmissionLink('')
        setCompletedFeatures('')
        setTechnologiesUsed('')
        setDeliveryMessage('')
        setAdditionalNotes('')
    }

    // Submit Project Delivery
    async function handleSubmitWork(assignmentID) {

        if (
            !deliveryTitle.trim() ||
            !submissionLink.trim() ||
            !completedFeatures.trim() ||
            !technologiesUsed.trim()
        ) {
            toast.error('Please complete all required fields')
            return
        }

        try {
            new URL(submissionLink.trim())
        } catch {
            toast.error('Please enter a valid project URL')
            return
        }

        try {
            setSubmitting(true)

            const response = await fetch(
                `http://localhost:5000/api/assignments/${assignmentID}/submit`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        freelancerID: user.id,
                        deliveryTitle,
                        submissionLink,
                        completedFeatures,
                        technologiesUsed,
                        deliveryMessage,
                        additionalNotes
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Submission failed')
            }

            toast.success('Project delivery submitted successfully!')

            setSelectedID(null)
            clearDeliveryForm()

            await fetchAssignments()

        } catch (error) {
            toast.error(error.message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="assignments-page">

            <h1>My Assignments</h1>
            <p>Manage your assigned projects and submit your completed work.</p>

            {loading && <p>Loading assignments...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && assignments.length === 0 && (
                <p>No assignments found.</p>
            )}

            <div className="assignments-grid">

                {assignments.map((item) => {

                    const status = (item.Status || 'PENDING')
                        .replaceAll('_', ' ')

                    return (
                        <div className="assignment-card" key={item.AssignmentID}>

                            <h3>{item.ProjectTitle}</h3>

                            <p>
                                <strong>Project ID:</strong> {item.ProjectID}
                            </p>

                            <p>
                                <strong>Description:</strong>{' '}
                                {item.Description || 'No description'}
                            </p>

                            <p>
                                <strong>Budget:</strong> Rs.{' '}
                                {Number(item.Budget || 0).toLocaleString()}
                            </p>

                            <p>
                                <strong>Deadline:</strong>{' '}
                                {item.Deadline
                                    ? new Date(item.Deadline).toLocaleDateString()
                                    : 'Not specified'}
                            </p>

                            <p>
                                <strong>Assigned Date:</strong>{' '}
                                {item.AssignedDate
                                    ? new Date(item.AssignedDate).toLocaleDateString()
                                    : 'Not specified'}
                            </p>

                            <span className={`assignment-status ${(item.Status || 'pending').toLowerCase().replaceAll('_', '-')}`}>
                                {status}
                            </span>

                            {item.Status?.toUpperCase() === 'IN_PROGRESS' && (
                                <button
                                    className="submit-work-btn"
                                    onClick={() => {
                                        if (selectedID === item.AssignmentID) {
                                            setSelectedID(null)
                                            clearDeliveryForm()
                                        } else {
                                            setSelectedID(item.AssignmentID)
                                            clearDeliveryForm()
                                        }
                                    }}
                                >
                                    Submit Project Delivery
                                </button>
                            )}

                            {selectedID === item.AssignmentID && (

                                <div className="submission-form">

                                    <h4>Project Delivery Form</h4>

                                    <p>Complete the details below before sending your project to the client.</p>

                                    <label>Delivery Title *</label>
                                    <input
                                        type="text"
                                        placeholder="Enter delivery title"
                                        value={deliveryTitle}
                                        onChange={(e) => setDeliveryTitle(e.target.value)}
                                    />

                                    <label>Project Link *</label>
                                    <input
                                        type="url"
                                        placeholder="https://github.com/username/project"
                                        value={submissionLink}
                                        onChange={(e) => setSubmissionLink(e.target.value)}
                                    />

                                    <label>Completed Features *</label>
                                    <textarea
                                        placeholder="List the features completed in this project..."
                                        value={completedFeatures}
                                        onChange={(e) => setCompletedFeatures(e.target.value)}
                                    />

                                    <label>Technologies Used *</label>
                                    <input
                                        type="text"
                                        placeholder="Example: React, Node.js, SQL Server"
                                        value={technologiesUsed}
                                        onChange={(e) => setTechnologiesUsed(e.target.value)}
                                    />

                                    <label>Delivery Message</label>
                                    <textarea
                                        placeholder="Write a message to your client..."
                                        value={deliveryMessage}
                                        onChange={(e) => setDeliveryMessage(e.target.value)}
                                    />

                                    <label>Additional Notes</label>
                                    <textarea
                                        placeholder="Any additional information..."
                                        value={additionalNotes}
                                        onChange={(e) => setAdditionalNotes(e.target.value)}
                                    />

                                    <button
                                        onClick={() => handleSubmitWork(item.AssignmentID)}
                                        disabled={submitting}
                                    >
                                        {submitting
                                            ? 'Submitting...'
                                            : 'Send Project to Client'}
                                    </button>

                                    <button
                                        onClick={() => {
                                            setSelectedID(null)
                                            clearDeliveryForm()
                                        }}
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>

                                </div>
                            )}

                        </div>
                    )
                })}

            </div>
        </div>
    )
}
