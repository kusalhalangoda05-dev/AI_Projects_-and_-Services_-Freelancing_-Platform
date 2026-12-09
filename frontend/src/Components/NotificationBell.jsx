
import { useEffect, useState } from "react";
import { FaBell } from "react-icons/fa";
import "./NotificationBell.css";

export default function NotificationBell() {

    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    const user = JSON.parse(localStorage.getItem("user") || "null");

    // Load Notifications
    async function loadNotifications() {

        if (!user?.id || !user?.accountType) {
            console.log("User details not found");
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/notifications/${user.id}/${user.accountType}`
            );

            if (!response.ok) {
                throw new Error("Failed to load notifications");
            }

            const data = await response.json();

            setNotifications(data);

            console.log("Notifications loaded:", data);

        } catch (error) {
            console.error("Notification Error:", error);
        }
    }

    // Mark Notification as Read
    async function markAsRead(notificationID) {

        try {
            const response = await fetch(
                `http://localhost:5000/api/notifications/${notificationID}/read`,
                {
                    method: "PUT"
                }
            );

            if (!response.ok) {
                throw new Error("Failed to update notification");
            }

            setNotifications(previous =>
                previous.map(item =>
                    item.NotificationID === notificationID
                        ? { ...item, IsRead: true }
                        : item
                )
            );

        } catch (error) {
            console.error("Mark as Read Error:", error);
        }
    }

    // Load notifications when component mounts
    useEffect(() => {

        loadNotifications();

        const interval = setInterval(() => {
            loadNotifications();
        }, 10000);

        return () => clearInterval(interval);

    }, []);

    const unreadCount = notifications.filter(
        item => !item.IsRead
    ).length;

    return (

        <div className="notification-container">

            <button
                type="button"
                className="notification-bell"
                onClick={() => setIsOpen(!isOpen)}
                title="Notifications"
            >

                <FaBell />

                {unreadCount > 0 && (
                    <span className="notification-badge">
                        {unreadCount}
                    </span>
                )}

            </button>

            {isOpen && (

                <div className="notification-dropdown">

                    <h3>Notifications</h3>

                    {notifications.length === 0 ? (

                        <p>No notifications yet</p>

                    ) : (

                        notifications.map(item => (

                            <div
                                key={item.NotificationID}
                                className={`notification-item ${
                                    item.IsRead ? "read" : "unread"
                                }`}
                                onClick={() =>
                                    !item.IsRead &&
                                    markAsRead(item.NotificationID)
                                }
                            >

                                <strong>{item.Title}</strong>

                                <p>{item.Message}</p>

                                <small>
                                    {new Date(item.CreatedAt).toLocaleString()}
                                </small>

                            </div>

                        ))

                    )}

                </div>

            )}

        </div>
    );
}
