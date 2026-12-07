import {
  useEffect,
  useState
} from "react";

import api from "../services/api";

export default function Users() {

  const [users, setUsers] = useState([]);

  const [error, setError] = useState("");

  async function load() {

    try {

      const response = await api.get("/users");

      setUsers(
        Array.isArray(response.data)
          ? response.data
          : response.data.users || []
      );

    } catch (requestError) {

      setError(
        requestError.response?.data?.message ||
        "Admin users API is not connected"
      );

    }

  }

  useEffect(() => {

    void load();

  }, []);

  async function update(id, data) {

    try {

      await api.patch(`/users/${id}`, data);

      await load();

    } catch (requestError) {

      setError(
        requestError.response?.data?.message ||
        "Update failed"
      );

    }

  }

  return (

    <>

      <div className="heading">

        <div>

          <small>ADMINISTRATION</small>

          <h1>User management</h1>

        </div>

      </div>

      {error && (
        <p className="notice">{error}</p>
      )}

      <section className="card table-wrap">

        <table>

          <thead>

            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Action</th>
            </tr>

          </thead>

          <tbody>

            {users.map(x => (

              <tr key={x._id}>

                <td>{x.name}</td>

                <td>{x.email}</td>

                <td>

                  <select
                    aria-label={`Role for ${x.name}`}
                    value={x.role}
                    onChange={e =>
                      update(x._id, {
                        role: e.target.value
                      })
                    }
                  >

                    <option value="member">
                      Member
                    </option>

                    <option value="admin">
                      Admin
                    </option>

                  </select>

                </td>

                <td>
                  {x.isActive ? "Active" : "Inactive"}
                </td>

                <td>

                  <button
                    type="button"
                    aria-label={`${x.isActive ? "Deactivate" : "Activate"} ${x.name}`}
                    onClick={() =>
                      update(x._id, {
                        isActive: !x.isActive
                      })
                    }
                  >

                    {x.isActive
                      ? "Deactivate"
                      : "Activate"}

                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </section>

    </>

  );

}