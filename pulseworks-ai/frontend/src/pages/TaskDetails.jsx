import {
  useEffect,
  useState
} from "react";

import {
  Link,
  useNavigate,
  useParams
} from "react-router-dom";

import api from "../services/api";

import {
  StatusBadge,
  PriorityBadge
} from "../components/TaskBadge";

export default function TaskDetails() {

  const { id } = useParams();

  const go = useNavigate();

  const [task, setTask] = useState(null);

  const [error, setError] = useState("");

  const [summary, setSummary] = useState("");

  useEffect(() => {

    api.get(`/tasks/${id}`)

      .then(r => setTask(r.data.task || r.data))

      .catch(requestError =>
        setError(
          requestError.response?.data?.message ||
          "Unable to load task"
        )
      );

  }, [id]);

  async function del() {

    if (confirm("Delete this task?")) {

      try {

        await api.delete(`/tasks/${id}`);

        void go("/tasks");

      } catch (requestError) {

        setError(
          requestError.response?.data?.message ||
          "Delete denied"
        );

      }

    }

  }

  async function ai() {

    try {

      const response = await api.post(`/ai/summarize/${id}`);

      setSummary(response.data.summary || response.data.aiSummary);

    } catch (requestError) {

      setError(
        requestError.response?.data?.message ||
        "AI endpoint not connected"
      );

    }

  }

  if (!task) {

    return (
      <div className="card">
        {error || "Loading..."}
      </div>
    );

  }

  return (

    <>

      <div className="heading">

        <div>
          <small>TASK DETAILS</small>

          <h1>{task.title}</h1>
        </div>

        <div className="actions">

          <Link to={`/tasks/${id}/edit`}>
            Edit
          </Link>

          <button onClick={del}>
            Delete
          </button>

        </div>

      </div>

      {error && (
        <p className="notice">{error}</p>
      )}

      <section className="card">

        <h3>Description</h3>

        <p>{task.description}</p>

        <div className="two">

          <p>
            Priority:{" "}
            <PriorityBadge priority={task.priority} />
          </p>

          <p>
            Status:{" "}
            <StatusBadge status={task.status} />
          </p>

          <p>
            Due:{" "}
            {task.dueDate
              ? new Date(task.dueDate).toLocaleDateString()
              : "—"}
          </p>

          <p>
            Assigned: {task.assignedTo?.name || "—"}
          </p>

        </div>

      </section>

      <section className="card">

        <div className="card-title">

          <h3>AI summary</h3>

          <button type="button" onClick={ai}>
            Generate summary
          </button>

        </div>

        <p>
          {summary ||
            task.aiSummary ||
            "Generate a short summary of this task."}
        </p>

      </section>

      <section className="card">

        <h3>Attachments</h3>

        {task.attachments?.length ? (

          task.attachments.map(a => (

            <p key={a._id || a.fileUrl || a.fileName}>

              <a
                href={a.fileUrl}
                target="_blank"
                rel="noreferrer"
              >
                {a.fileName || "Open attachment"}
              </a>

            </p>

          ))

        ) : (

          <p>No attachments.</p>

        )}

      </section>

    </>

  );

}