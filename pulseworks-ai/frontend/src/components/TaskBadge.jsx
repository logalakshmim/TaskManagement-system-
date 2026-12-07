export function StatusBadge({ status }) {

  return (

    <span
      className={
        "badge " +
        (status || "Pending")
          .toLowerCase()
          .replaceAll(" ", "-")
      }
    >

      {status || "Pending"}

    </span>

  );

}

export function PriorityBadge({ priority }) {

  return (

    <span
      className={
        "priority " +
        (priority || "Medium").toLowerCase()
      }
    >

      {priority || "Medium"}

    </span>

  );

}