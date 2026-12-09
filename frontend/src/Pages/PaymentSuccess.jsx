
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './PaymentSuccess.css'

export default function PaymentSuccess() {

    const [status, setStatus] = useState('checking')

    useEffect(() => {

        const user = JSON.parse(localStorage.getItem('user') || 'null')

        if (!user?.id) {
            setStatus('unknown')
            return
        }

        const endpoint = user.accountType?.toLowerCase() === 'client'
            ? `http://localhost:5000/api/client-payments/${user.id}`
            : `http://localhost:5000/api/payments/${user.id}`

        fetch(endpoint)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Unable to check payment')
                }
                return response.json()
            })
            .then(data => {
                const paymentID = new URLSearchParams(window.location.search)
                    .get('paymentID')

                const payment = data.find(
                    item => String(item.PaymentID) === String(paymentID)
                )

                setStatus(
                    payment?.PaymentStatus?.toUpperCase() === 'PAID'
                        ? 'success'
                        : 'pending'
                )
            })
            .catch(() => setStatus('unknown'))

    }, [])

    return (
        <div className="payment-success-page">

            {status === 'checking' && (
                <>
                    <h2>Checking Payment...</h2>
                    <p>Please wait.</p>
                </>
            )}

            {status === 'success' && (
                <>
                    <h1>Payment Successful!</h1>
                    <p>Your payment has been confirmed.</p>
                </>
            )}

            {status === 'pending' && (
                <>
                    <h1>Payment Pending</h1>
                    <p>Your payment has not been confirmed yet. Please check again later.</p>
                </>
            )}

            {status === 'unknown' && (
                <>
                    <h1>Payment Status Unavailable</h1>
                    <p>We could not verify your payment status.</p>
                </>
            )}

            <Link to="/payments">Go to Payments</Link>

        </div>
    )
}
