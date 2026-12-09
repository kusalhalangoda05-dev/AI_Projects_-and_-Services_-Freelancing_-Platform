
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import './Proposals.css'

export default function Proposals() {
    const [proposals, setProposals] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const accountType = (user?.accountType || '').toLowerCase()

    useEffect(() => {
        async function fetchProposals() {
            try {
                setLoading(true)
                setError('')

                const endpoint = accountType === 'client'
                    ? `http://localhost:5000/api/client-proposals/${user.id}`
                    : `http://localhost:5000/api/proposals/${user.id}`

                const response = await fetch(endpoint)

                if (!response.ok) {
                    throw new Error('Failed to load proposals')
                }

                const data = await response.json()
                setProposals(data)

            } catch (error) {
                console.log(error.message)
                setError('Unable to load proposals.')
            } finally {
                setLoading(false)
            }
        }

        if (user?.id && ['client', 'freelancer'].includes(accountType)) {
            fetchProposals()
        } else {
            setError('Please login with a valid account.')
            setLoading(false)
        }
    }, [user?.id, accountType])

    async function updateProposalStatus(proposalID, status) {
        try {
            const response = await fetch(
                `http://localhost:5000/api/proposals/${proposalID}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        clientID: user.id,
                        status: status
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Update failed')
            }

            setProposals((previous) =>
                previous.map((proposal) =>
                    proposal.ProposalID === proposalID
                        ? { ...proposal, Status: status }
                        : proposal
                )
            )

            toast.success(data.message)

        } catch (error) {
            toast.error(error.message)
        }
    }

    return (
        <div className="proposals-page">

            <div className="proposals-header">
                <h1>
                    {accountType === 'client'
                        ? 'Received Proposals'
                        : 'My Proposals'}
                </h1>

                <p>
                    {accountType === 'client'
                        ? 'Review proposals submitted for your projects.'
                        : 'View your submitted project proposals.'}
                </p>
            </div>

            <div className="proposals-container">

                {loading && <p>Loading proposals...</p>}

                {error && <p>{error}</p>}

                {!loading && !error && proposals.length === 0 && (
                    <p>No proposals found.</p>
                )}

                {!loading && !error && proposals.map((proposal) => (

                    <div
                        className="proposal-card"
                        key={proposal.ProposalID}
                    >

                        <div className="proposal-info">

                            <h2>{proposal.ProjectTitle}</h2>

                            <p>
                                Proposal ID: {proposal.ProposalID}
                            </p>

                            {accountType === 'client' && (
                                <p>
                                    Freelancer: {proposal.FreelancerName}
                                </p>
                            )}

                            <p>
                                Proposed Amount: Rs. {
                                    Number(proposal.ProposedAmount).toLocaleString('en-US')
                                }
                            </p>

                            <p>
                                Cover Letter: {
                                    proposal.CoverLetter || 'No cover letter'
                                }
                            </p>

                        </div>

                        <div className="proposal-actions">

                            <span className={`proposal-status ${(proposal.Status || 'pending').toLowerCase()}`}>
                                {proposal.Status}
                            </span>

                            {accountType === 'client' &&
                                proposal.Status?.toUpperCase() === 'PENDING' && (

                                <div>
                                    <button
                                        onClick={() => updateProposalStatus(
                                            proposal.ProposalID,
                                            'ACCEPTED'
                                        )}
                                    >
                                        Accept
                                    </button>

                                    <button
                                        onClick={() => updateProposalStatus(
                                            proposal.ProposalID,
                                            'REJECTED'
                                        )}
                                    >
                                        Reject
                                    </button>
                                </div>
                            )}

                        </div>

                    </div>
                ))}

            </div>

        </div>
    )
}
