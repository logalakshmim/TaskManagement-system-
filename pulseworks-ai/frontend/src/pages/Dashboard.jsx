import {
  useEffect,
  useState
} from "react";

import { Link } from "react-router-dom";

import { Plus } from "lucide-react";

import api from "../services/api";

import StatCard from "../components/StatCard";

import {
  StatusBadge,
  PriorityBadge
} from "../components/TaskBadge";

import { useAuth } from "../context/AuthContext";

export default function Dashboard() {

  const [tasks, setTasks] = useState([]);

  const [error, setError] = useState("");

  const { user } = useAuth();

  useEffect(() => {

    api.get("/tasks")

      .then(r =>
        setTasks(
          Array.isArray(r.data)
            ? r.data
            : r.data.tasks || []
        )
      )

      .catch(e =>
        setError(
          e.response?.data?.message ||
          "Tasks endpoint is not connected yet"
        )
      );

  }, []);

  const count = (s) =>
    tasks.filter(x => x.status === s).length;

  return (

    <>

      <div className="heading">

        <div>

          <small>OVERVIEW</small>

          <h1>
            Good to see you, {user?.name?.split(" ")[0]}
          </h1>

          <p>
            Here's what's happening in your workspace.
          </p>

        </div>

        <Link
          className="primary button"
          to="/tasks/new"
        >

          <Plus size={17} />

          Create task

        </Link>

      </div>

      <div className="stats">

        <StatCard
          title="Total tasks"
          value={tasks.length}
          icon="▣"
        />

        <StatCard
          title="Pending"
          value={count("Pending")}
          icon="◷"
        />

        <StatCard
          title="In progress"
          value={count("In Progress")}
          icon="◉"
        />

        <StatCard
          title="Completed"
          value={count("Completed")}
          icon="✓"
        />

      </div>

      {error && (
        <p className="notice">{error}</p>
      )}

      <section className="card">

        <div className="card-title">

          <h3>Recent tasks</h3>

          <Link to="/tasks">
            View all →
          </Link>

        </div>

        {tasks.length ? (

          <div className="table-wrap">

            <table>

              <thead>

                <tr>
                  <th>Task</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due date</th>
                </tr>

              </thead>

              <tbody>

                {tasks.slice(0, 7).map(x => (

                  <tr key={x._id}>

                    <td>
                      <b>{x.title}</b>
                      <small>
                        {x.description?.slice(0, 60)}
                      </small>
                    </td>

                    <td>
                      <PriorityBadge priority={x.priority} />
                    </td>

                    <td>
                      <StatusBadge status={x.status} />
                    </td>

                    <td>
                      {x.dueDate
                        ? new Date(x.dueDate).toLocaleDateString()
                        : "—"}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="empty">
            No tasks available yet. Create your first task.
          </div>

        )}

      </section>

    </>

  );

}