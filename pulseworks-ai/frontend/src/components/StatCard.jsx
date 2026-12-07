export default function StatCard({
  title,
  value,
  icon
}) {

  return (

    <article className="stat">

      <span>
        {icon} {title}
      </span>

      <strong>
        {value}
      </strong>

      <small>
        Workspace overview
      </small>

    </article>

  );

}