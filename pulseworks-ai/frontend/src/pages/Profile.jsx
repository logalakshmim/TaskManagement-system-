import { useAuth } from "../context/AuthContext";

export default function Profile() {

  const { user } = useAuth();

  return (

    <>

      <div className="heading">

        <div>

          <small>ACCOUNT</small>

          <h1>My profile</h1>

        </div>

      </div>

      <section className="card profile">

        <div className="big-avatar">
          {user?.name?.[0]?.toUpperCase()}
        </div>

        <h2>{user?.name}</h2>

        <p>{user?.email}</p>

        <span className="badge">
          {user?.role}
        </span>

      </section>

    </>

  );

}