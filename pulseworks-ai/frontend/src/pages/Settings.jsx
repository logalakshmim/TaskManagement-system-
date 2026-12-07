import { useAuth } from "../context/AuthContext";

export default function Settings() {

  const { user } = useAuth();

  return (

    <>

      <div className="heading">

        <div>

          <small>PREFERENCES</small>

          <h1>Settings</h1>

        </div>

      </div>

      <section className="card">

        <h3>Account settings</h3>

        <p>
          Signed in as {user?.email}
        </p>

        <hr />

        <p>
          Role: <b>{user?.role}</b>
        </p>

        <p>
          Authentication uses an HttpOnly session cookie.
        </p>

      </section>

    </>

  );

}