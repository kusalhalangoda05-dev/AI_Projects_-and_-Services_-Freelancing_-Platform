
import { useEffect, useState } from "react";
import "./FreelancerServices.css";

export default function FreelancerServices() {
    const [services, setServices] = useState([]);
    const [selectedServices, setSelectedServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    const freelancerID = 12;
    const token = localStorage.getItem("token");

    useEffect(() => {
        loadServices();
    }, []);

    async function loadServices() {
        try {
            const servicesResponse = await fetch(
                "http://localhost:5000/api/services"
            );

            if (!servicesResponse.ok) {
                throw new Error("Unable to load available services.");
            }

            const servicesData = await servicesResponse.json();
            setServices(servicesData);

            const selectedResponse = await fetch(
                `http://localhost:5000/api/freelancers/${freelancerID}/services`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const selectedData = await selectedResponse.json();

            if (!selectedResponse.ok) {
                throw new Error(selectedData.message || "Unable to load your services.");
            }

            setSelectedServices(
                selectedData.map(service => service.ServiceID)
            );

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    function handleServiceChange(serviceID) {
        setSelectedServices(previous =>
            previous.includes(serviceID)
                ? previous.filter(id => id !== serviceID)
                : [...previous, serviceID]
        );

        setMessage("");
    }

    async function saveServices() {
        setSaving(true);
        setMessage("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/freelancers/${freelancerID}/services`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        serviceIDs: selectedServices
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save services.");
            }

            setMessage(data.message || "Services saved successfully!");

        } catch (error) {
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="services-loading">
                <div className="services-spinner"></div>
                <p>Loading your AI services...</p>
            </div>
        );
    }

    return (
        <div className="freelancer-services-page">

            <div className="freelancer-services-container">

                <div className="freelancer-services-header">
                    <span className="services-label">FREELANCER PROFILE</span>

                    <h1>Manage My Services</h1>

                    <p>
                        Choose the AI services you provide to clients.
                        Your selected services will be displayed on your profile.
                    </p>
                </div>

                <div className="services-summary">
                    <div>
                        <h3>{services.length}</h3>
                        <p>Available Services</p>
                    </div>

                    <div>
                        <h3>{selectedServices.length}</h3>
                        <p>Selected Services</p>
                    </div>
                </div>

                <div className="freelancer-services-grid">

                    {services.map((service, index) => (

                        <label
                            key={service.ServiceID}
                            className={`freelancer-service-card ${
                                selectedServices.includes(service.ServiceID)
                                    ? "selected"
                                    : ""
                            }`}
                        >

                            <div className="service-card-top">
                                <div className="service-number">
                                    {String(index + 1).padStart(2, "0")}
                                </div>

                                <input
                                    type="checkbox"
                                    checked={selectedServices.includes(service.ServiceID)}
                                    onChange={() =>
                                        handleServiceChange(service.ServiceID)
                                    }
                                />
                            </div>

                            <div className="freelancer-service-details">
                                <h3>{service.ServiceName}</h3>

                                <p>
                                    {service.Description || "AI service solution for your clients."}
                                </p>
                            </div>

                            <span className="service-select-text">
                                {selectedServices.includes(service.ServiceID)
                                    ? "Selected"
                                    : "Select service"}
                            </span>

                        </label>

                    ))}

                </div>

                <div className="services-save-section">

                    <p>
                        {selectedServices.length} service(s) selected
                    </p>

                    <button
                        onClick={saveServices}
                        disabled={saving}
                        className="freelancer-services-save"
                    >
                        {saving ? "Saving..." : "Save My Services"}
                    </button>

                    {message && (
                        <p className={`freelancer-services-message ${
                            message.toLowerCase().includes("success")
                                ? "success"
                                : "error"
                        }`}>
                            {message}
                        </p>
                    )}

                </div>

            </div>

        </div>
    );
}
