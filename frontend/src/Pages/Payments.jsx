
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import './Payments.css'

export default function Payments() {

  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [payingID, setPayingID] = useState(null)

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const isClient = user?.accountType?.toLowerCase() === 'client'

  // Load payments
  async function loadPayments() {

    if (!user?.id) {
      setLoading(false)
      return
    }

    const endpoint = isClient
      ? `http://localhost:5000/api/client-payments/${user.id}`
      : `http://localhost:5000/api/payments/${user.id}`

    try {
      const response = await fetch(endpoint)

      if (!response.ok) {
        throw new Error('Failed to load payments')
      }

      const data = await response.json()
      setPayments(data)

    } catch (error) {
      console.error('Payment Error:', error)
      toast.error('Unable to load payments')

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPayments()
  }, [])

  // Payment Simulation
  async function handlePayment(paymentID, outcome) {

    try {
      setPayingID(paymentID)

      const response = await fetch(
        `http://localhost:5000/api/payments/${paymentID}/simulate`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ outcome })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Payment simulation failed')
      }

      if (outcome === 'SUCCESS') {
        toast.success('Payment successful!')
      } else if (outcome === 'FAILED') {
        toast.error('Payment failed!')
      } else {
        toast('Payment cancelled')
      }

      await loadPayments()

    } catch (error) {
      console.error('Payment Simulation Error:', error)
      toast.error(error.message || 'Payment failed')

    } finally {
      setPayingID(null)
    }
  }

  if (loading) {
    return <div className="payments-page">Loading payments...</div>
  }

  return (
    <div className="payments-page">

      <h1>Payments</h1>
      <p>Manage project payment details</p>

      <div className="payments-grid">

        {payments.length === 0 ? (
          <p>No payment records found.</p>
        ) : (

          payments.map(payment => (

            <div className="payment-card" key={payment.PaymentID}>

              <h3>{payment.ProjectTitle}</h3>

              <p>Payment ID: {payment.PaymentID}</p>

              <p>
                Amount: Rs. {Number(payment.Amount).toLocaleString('en-LK')}
              </p>

              <p>
                Date: {payment.PaymentDate
                  ? new Date(payment.PaymentDate).toLocaleDateString()
                  : 'Not paid yet'}
              </p>

              <span className={`payment-status ${String(payment.PaymentStatus).toLowerCase()}`}>
                {payment.PaymentStatus}
              </span>

              {isClient &&
                String(payment.PaymentStatus).toUpperCase() === 'PENDING' && (

                <div className="checkout-details">

                  <h4>Payment Simulation</h4>

                  <button
                    className="pay-now-btn"
                    onClick={() => handlePayment(payment.PaymentID, 'SUCCESS')}
                    disabled={payingID !== null}
                  >
                    {payingID === payment.PaymentID
                      ? 'Processing...'
                      : 'Simulate Success'}
                  </button>

                  <button
                    className="pay-failed-btn"
                    onClick={() => handlePayment(payment.PaymentID, 'FAILED')}
                    disabled={payingID !== null}
                  >
                    Simulate Failed
                  </button>

                  <button
                    className="pay-cancel-btn"
                    onClick={() => handlePayment(payment.PaymentID, 'CANCELLED')}
                    disabled={payingID !== null}
                  >
                    Cancel
                  </button>

                </div>

              )}

            </div>

          ))

        )}

      </div>

    </div>
  )
}
