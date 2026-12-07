import {
  useEffect,
  useState
} from "react";

import {
  useNavigate,
  useParams
} from "react-router-dom";

import api from "../services/api";

export default function TaskForm() {

  const { id } = useParams();

  const go = useNavigate();

  const [users, setUsers] = useState([]);

  const [error, setError] = useState("");

  const [form, setForm] = useState({

    title: "",
    description: "",
    priority: "Medium",
    status: "Pending",
    dueDate: "",
    assignedTo: ""

  });

  useEffect(() => {

    api.get("/users")

      .then(r =>
        setUsers(
          Array.isArray(r.data)
            ? r.data
            : r.data.users || []
        )
      )

      .catch(requestError =>
        setError(
          requestError.response?.data?.message ||
            "Could not load users"
        )
      );

    if (id) {

      api.get(`/tasks/${id}`)

        .then(r => {

          let x = r.data.task || r.data;

          setForm({

            ...x,

            dueDate: x.dueDate?.slice(0, 10) || "",

            assignedTo:
              x.assignedTo?._id ||
              x.assignedTo ||
              ""

          });

        })

        .catch(e =>
          setError(
            e.response?.data?.message ||
            "Could not load task"
          )
        );

    }

  }, [id]);

  function change(e) {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  }

  async function save(e) {

    e.preventDefault();

    try {

      if (id) {

        await api.put(`/tasks/${id}`, form);

      } else {

        await api.post("/tasks", form);

      }

      void go("/tasks");

    } catch (requestError) {

      setError(
        requestError.response?.data?.message ||
        "Save failed. Check permissions and API route."
      );

    }

  }

  return (

    <>

      <div className="heading">

        <div>
          <small>TASK MANAGEMENT</small>

          <h1>
            {id ? "Edit task" : "Create task"}
          </h1>
        </div>

      </div>

      <form
        className="card form"
        onSubmit={save}
      >

        {error && (
          <p className="error">{error}</p>
        )}

        <label>
          <span>Title</span>

          <input
            name="title"
            minLength="5"
            required
            value={form.title}
            onChange={change}
          />

        </label>

        <label>
          <span>Description</span>

          <textarea
            name="description"
            required
            rows="4"
            value={form.description}
            onChange={change}
          />

        </label>

        <div className="two">

          <label>
            <span>Priority</span>

            <select
              name="priority"
              value={form.priority}
              onChange={change}
            >

              <option>Low</option>
              <option>Medium</option>
              <option>High</option>

            </select>

          </label>

          <label>
            <span>Status</span>

            <select
              name="status"
              value={form.status}
              onChange={change}
            >

              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>

            </select>

          </label>

          <label>
            <span>Due date</span>

            <input
              type="date"
              name="dueDate"
              required
              value={form.dueDate}
              onChange={change}
            />

          </label>

          <label>
            <span>Assign to</span>

            <select
              name="assignedTo"
              required
              value={form.assignedTo}
              onChange={change}
            >

              <option value="">
                Select user
              </option>

              {users.map(user => (

                <option
                  value={user._id}
                  key={user._id}
                >
                  {user.name}
                </option>

              ))}

            </select>

          </label>

        </div>

        <div className="actions">

          <button
            type="button"
            onClick={() => go("/tasks")}
          >
            Cancel
          </button>

          <button className="primary" type="submit">
            Save task
          </button>

        </div>

      </form>

    </>

  );

}