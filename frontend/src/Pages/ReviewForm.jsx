
import { useEffect, useState } from 'react'
import './ReviewForm.css'

export default function ReviewForm() {
    const [assignments, setAssignments] = useState([])
    const [assignmentID, setAssignmentID] = useState('')
    const [rating, setRating] = useState(5)
    const [communication, setCommunication] = useState(5)
    const [workQuality, setWorkQuality] = useState(5)
    const [timeliness, setTimeliness] = useState(5)
    const [comment, setComment] = useState('')
    const [message, setMessage] = useState('')
    const [messageType, setMessageType] = useState('')
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    const user = JSON.parse(localStorage.getItem('user') || 'null')

    const selectedProject = assignments.find(
        item => item.AssignmentID === Number(assignmentID)
    )

    useEffect(() => {
        async function fetchAssignments() {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/client-completed-assignments/${user.id}`
                )

                if (!response.ok) {
                    throw new Error('Failed to load completed projects')
                }

                const data = await response.json()
                setAssignments(data)

            } catch (error) {
                setMessage(error.message)
                setMessageType('error')
            } finally {
                setLoading(false)
            }
        }

        if (user?.id && user.accountType?.toLowerCase() === 'client') {
            fetchAssignments()
        } else {
            setMessage('Please login as a client.')
            setMessageType('error')
            setLoading(false)
        }
    }, [])

    function StarRating({ value, onChange }) {
        return (
            <div className="star-rating">
                {[1, 2, 3, 4, 5].map(star => (
                    <button
                        key={star}
                        type="button"
                        className={star <= value ? 'star active' : 'star'}
                        onClick={() => onChange(star)}
                        aria-label={`Rate ${star} out of 5`}
                    >
                        ★
                    </button>
                ))}
                <span>{value}/5</span>
            </div>
        )
    }

    async function submitReview(e) {
        e.preventDefault()
        setMessage('')
        setSubmitting(true)

        try {
            const response = await fetch('http://localhost:5000/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    assignmentID: Number(assignmentID),
                    clientID: user.id,
                    rating: Number(rating),
                    comment: comment.trim()
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Failed to submit review')
            }

            setMessage('Your review has been submitted successfully!')
            setMessageType('success')

            setAssignments(prev =>
                prev.filter(item => item.AssignmentID !== Number(assignmentID))
            )

            setAssignmentID('')
            setRating(5)
            setCommunication(5)
            setWorkQuality(5)
            setTimeliness(5)
            setComment('')

        } catch (error) {
            setMessage(error.message)
            setMessageType('error')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <div className="review-loading">
                <div className="review-spinner"></div>
                <p>Loading completed projects...</p>
            </div>
        )
    }

    return (
        <div className="review-form-page">

            <div className="review-header">
                <div>
                    <span className="review-eyebrow">CLIENT FEEDBACK</span>
                    <h1>Share Your Experience</h1>
                    <p>Your feedback helps freelancers improve their services.</p>
                </div>

                
            </div>

            {message && (
                <div className={`review-message ${messageType}`}>
                    {messageType === 'success' ? '✓' : '⚠'}
                    <span>{message}</span>
                    <button type="button" onClick={() => setMessage('')}>×</button>
                </div>
            )}

            {assignments.length === 0 ? (
                <div className="review-empty">
                    <div className="empty-icon">✦</div>
                    <h2>No Projects Available</h2>
                    <p>Completed projects that haven't been reviewed will appear here.</p>
                </div>
            ) : (
                <div className="review-layout">

                    <form className="review-card" onSubmit={submitReview}>

                        <div className="review-section-heading">
                            <span className="section-number">01</span>
                            <div>
                                <h2>Select Project</h2>
                                <p>Choose the completed project you want to review.</p>
                            </div>
                        </div>

                        <label className="review-label">Completed Project</label>

                        <select
                            className="review-select"
                            value={assignmentID}
                            onChange={e => setAssignmentID(e.target.value)}
                            required
                        >
                            <option value="">Choose a project</option>
                            {assignments.map(item => (
                                <option
                                    key={item.AssignmentID}
                                    value={item.AssignmentID}
                                >
                                    {item.ProjectTitle}
                                </option>
                            ))}
                        </select>

                        <div className="review-divider"></div>

                        <div className="review-section-heading">
                            <span className="section-number">02</span>
                            <div>
                                <h2>Rate Your Experience</h2>
                                <p>How was your overall experience?</p>
                            </div>
                        </div>

                        <div className="rating-group">
                            <label className="review-label">Overall Rating</label>
                            <StarRating value={rating} onChange={setRating} />
                        </div>

                        <div className="rating-group">
                            <label className="review-label">Communication</label>
                            <StarRating value={communication} onChange={setCommunication} />
                        </div>

                        <div className="rating-group">
                            <label className="review-label">Work Quality</label>
                            <StarRating value={workQuality} onChange={setWorkQuality} />
                        </div>

                        <div className="rating-group">
                            <label className="review-label">Timeliness</label>
                            <StarRating value={timeliness} onChange={setTimeliness} />
                        </div>

                        <div className="review-divider"></div>

                        <div className="review-section-heading">
                            <span className="section-number">03</span>
                            <div>
                                <h2>Write Your Review</h2>
                                <p>Tell us about your experience with this freelancer.</p>
                            </div>
                        </div>

                        <label className="review-label">Your Feedback</label>

                        <textarea
                            className="review-textarea"
                            value={comment}
                            onChange={e => setComment(e.target.value)}
                            placeholder="Share your experience here..."
                            maxLength={500}
                            rows={5}
                        />

                        <div className="character-count">
                            {comment.length}/500 characters
                        </div>

                        <button
                            type="submit"
                            className="review-submit-btn"
                            disabled={!assignmentID || submitting}
                        >
                            {submitting ? 'Submitting...' : 'Submit Your Review →'}
                        </button>

                    </form>

                    <aside className="review-preview">

                        <div className="preview-top">
                            <span>LIVE PREVIEW</span>
                            <span className="preview-dot"></span>
                        </div>

                        <h2>Your Review</h2>
                        <p className="preview-description">
                            This is how your feedback will look.
                        </p>

                        <div className="preview-project">
                            <span>PROJECT</span>
                            <h3>{selectedProject?.ProjectTitle || 'Select a project'}</h3>
                        </div>

                        <div className="preview-stars">
                            {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
                            <span>{rating}.0 / 5.0</span>
                        </div>

                        <div className="preview-rating-list">
                            <p>Communication <strong>{communication}/5</strong></p>
                            <p>Work Quality <strong>{workQuality}/5</strong></p>
                            <p>Timeliness <strong>{timeliness}/5</strong></p>
                        </div>

                        <div className="preview-comment">
                            <span>YOUR COMMENT</span>
                            <p>{comment || 'Your feedback will appear here...'}</p>
                        </div>

                        <div className="preview-footer">
                            ✦ Thank you for sharing your experience!
                        </div>

                    </aside>
                </div>
            )}
        </div>
    )
}
