import {
  useEffect,
  useState
} from "react";

import { Link } from "react-router-dom";

import { Plus } from "lucide-react";

import api from "../services/api";

import {
  StatusBadge,
  PriorityBadge
} from "../components/TaskBadge";

export default function Tasks() {

  const [tasks, setTasks] = useState([]);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("All");

  const [error, setError] = useState("");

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
          "GET /tasks API is not ready"
        )
      );

  }, []);

  const list = tasks.filter(
    x =>
      x.title?.toLowerCase().includes(search.toLowerCase()) &&
      (status === "All" || x.status === status)
  );

  return (

    <>

      <div className="heading">

        <div>

          <small>WORKSPACE</small>

          <h1>Tasks</h1>

          <p>
            Organize work and track progress.
          </p>

        </div>

        <Link
          className="primary button"
          to="/tasks/new"
        >

          <Plus size={17} />

          New task

        </Link>

      </div>

      <div className="filters">

        <input
          placeholder="Search task title..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
        >

          <option>All</option>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>

        </select>

      </div>

      {error && (
        <p className="notice">{error}</p>
      )}

      <section className="card table-wrap">

        <table>

          <thead>

            <tr>
              <th>Task</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Due date</th>
              <th></th>
            </tr>

          </thead>

          <tbody>

            {list.map(x => (

              <tr key={x._id}>

                <td>
                  <b>{x.title}</b>
                  <small>
                    {x.description?.slice(0, 50)}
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

                <td>
                  <Link to={`/tasks/${x._id}`}>
                    Open
                  </Link>
                </td>

              </tr>

            ))}

          </tbody>

        </table>

        {!list.length && (

          <div className="empty">
            No matching tasks.
          </div>

        )}

      </section>

    </>

  );

}