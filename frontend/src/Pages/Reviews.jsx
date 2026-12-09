
import { useEffect, useMemo, useState } from 'react'
import './Reviews.css'

export default function Reviews() {
    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('ALL')

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || 'null')

        if (!user?.id) {
            setLoading(false)
            return
        }

        const endpoint =
            user.accountType?.toLowerCase() === 'freelancer'
                ? `http://localhost:5000/api/reviews/${user.id}`
                : `http://localhost:5000/api/client-reviews/${user.id}`

        fetch(endpoint)
            .then(response => {
                if (!response.ok) throw new Error('Failed to load reviews')
                return response.json()
            })
            .then(data => setReviews(data))
            .catch(error => console.error('Reviews Error:', error))
            .finally(() => setLoading(false))
    }, [])

    const averageRating = useMemo(() => {
        if (!reviews.length) return '0.0'

        const total = reviews.reduce(
            (sum, review) => sum + Number(review.Rating || 0), 0
        )

        return (total / reviews.length).toFixed(1)
    }, [reviews])

    const ratingCounts = useMemo(() => {
        return [5, 4, 3, 2, 1].map(rating => ({
            rating,
            count: reviews.filter(
                review => Number(review.Rating) === rating
            ).length
        }))
    }, [reviews])

    const filteredReviews = useMemo(() => {
        if (filter === 'ALL') return reviews

        return reviews.filter(
            review => Number(review.Rating) === Number(filter)
        )
    }, [reviews, filter])

    if (loading) {
        return (
            <div className="reviews-loading">
                <div className="reviews-spinner"></div>
                <p>Loading your reviews...</p>
            </div>
        )
    }

    return (
        <div className="reviews-page">

            <div className="reviews-header">
                <div>
                    <span className="reviews-eyebrow">FEEDBACK CENTER</span>
                    <h1>Reviews & Ratings</h1>
                    <p>Discover what people are saying about their experience.</p>
                </div>

                
            </div>

            <div className="reviews-stats">

                <div className="review-stat-card">
                    <div className="stat-icon purple">★</div>
                    <div>
                        <span>Average Rating</span>
                        <h2>{averageRating} <small>/ 5.0</small></h2>
                    </div>
                </div>

                <div className="review-stat-card">
                    <div className="stat-icon blue">✦</div>
                    <div>
                        <span>Total Reviews</span>
                        <h2>{reviews.length}</h2>
                    </div>
                </div>

                <div className="review-stat-card">
                    <div className="stat-icon yellow">🏆</div>
                    <div>
                        <span>5 Star Reviews</span>
                        <h2>
                            {ratingCounts.find(item => item.rating === 5)?.count || 0}
                        </h2>
                    </div>
                </div>

            </div>

            <div className="reviews-content">

                <div className="rating-summary">
                    <h2>Rating Breakdown</h2>
                    <p>Overview of all received ratings</p>

                    {ratingCounts.map(item => (
                        <div className="rating-bar-row" key={item.rating}>
                            <span>{item.rating} ★</span>

                            <div className="rating-bar">
                                <div
                                    className="rating-bar-fill"
                                    style={{
                                        width: `${reviews.length
                                            ? (item.count / reviews.length) * 100
                                            : 0}%`
                                    }}
                                />
                            </div>

                            <span className="rating-count">{item.count}</span>
                        </div>
                    ))}
                </div>

                <div className="reviews-list-section">

                    <div className="reviews-list-header">
                        <div>
                            <h2>Customer Reviews</h2>
                            <p>{filteredReviews.length} reviews displayed</p>
                        </div>

                        <select
                            className="review-filter"
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                        >
                            <option value="ALL">All Ratings</option>
                            <option value="5">5 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="2">2 Stars</option>
                            <option value="1">1 Star</option>
                        </select>
                    </div>

                    {filteredReviews.length === 0 ? (
                        <div className="reviews-empty">
                            <div>✦</div>
                            <h3>No Reviews Found</h3>
                            <p>
                                {reviews.length
                                    ? 'No reviews match this rating filter.'
                                    : 'Reviews will appear here when feedback is available.'}
                            </p>
                        </div>
                    ) : (
                        <div className="review-cards-grid">

                            {filteredReviews.map(review => (
                                <div className="advanced-review-card" key={review.ReviewID}>

                                    <div className="review-card-top">
                                        <div className="review-avatar">
                                            {review.ReviewerType?.charAt(0) || 'U'}
                                        </div>

                                        <div>
                                            <h3>{review.ReviewerType || 'User'}</h3>
                                            <span>Verified Review</span>
                                        </div>

                                        <span className="review-rating-badge">
                                            ★ {review.Rating}/5
                                        </span>
                                    </div>

                                    <div className="review-card-stars">
                                        {'★'.repeat(Number(review.Rating))}
                                        {'☆'.repeat(5 - Number(review.Rating))}
                                    </div>

                                    <h4>{review.ProjectTitle || 'Project Review'}</h4>

                                    <p className="review-card-comment">
                                        {review.Comment || 'No comment provided.'}
                                    </p>

                                    <div className="review-card-footer">
                                        <span>Project Feedback</span>
                                        <span>
                                            {review.ReviewDate
                                                ? new Date(review.ReviewDate).toLocaleDateString()
                                                : 'Date unavailable'}
                                        </span>
                                    </div>

                                </div>
                            ))}

                        </div>
                    )}

                </div>
            </div>
        </div>
    )
}
