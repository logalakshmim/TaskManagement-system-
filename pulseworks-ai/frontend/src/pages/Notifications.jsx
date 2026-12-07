import {
  useEffect,
  useState
} from "react";

import api from "../services/api";
import { socket } from "../services/socket";

export default function Notifications() {

  const [notifications, setNotifications] = useState([]);

  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/notifications")
      .then(r =>
        setNotifications(
          Array.isArray(r.data)
            ? r.data
            : r.data.notifications || []
        )
      )
      .catch(e =>
        setError(
          e.response?.data?.message ||
          "Notifications API not connected"
        )
      );

    socket.connect();
    socket.on("notification:new", notification => {
      setNotifications(old => [notification, ...old]);
    });

    return () => {
      socket.off("notification:new");
      socket.disconnect();
    };
  }, []);

  async function markAllRead() {
    try {
      await api.patch("/notifications/read-all");
      setNotifications(old =>
        old.map(notification => ({
          ...notification,
          isRead: true
        }))
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Could not mark notifications as read"
      );
    }
  }

  async function markRead(id) {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(old =>
        old.map(notification =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Could not update notification"
      );
    }
  }

  return (

    <>

      <div className="heading">

        <div>

          <small>UPDATES</small>

          <h1>Notifications</h1>

        </div>

        <button
          type="button"
          className="primary"
          onClick={markAllRead}
          disabled={!notifications.some(notification => !notification.isRead)}
        >
          Mark all read
        </button>

      </div>

      {error && (
        <p className="notice">{error}</p>
      )}

      <section className="card">

        {notifications.length ? (

          notifications.map(x => (

            <article
              className="notification"
              key={x._id}
            >

              <b>{x.title || x.message}</b>

              <p>{x.message}</p>

              <small>
                {x.createdAt
                  ? new Date(x.createdAt).toLocaleString()
                  : ""}
              </small>

              {!x.isRead && (
                <button
                  type="button"
                  onClick={() => markRead(x._id)}
                >
                  Mark read
                </button>
              )}

            </article>

          ))

        ) : (

          <div className="empty">
            You're all caught up. Notifications will appear here.
          </div>

        )}

      </section>

    </>

  );

}