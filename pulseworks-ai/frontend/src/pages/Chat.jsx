import {
  useEffect,
  useState
} from "react";

import api from "../services/api";

import { socket } from "../services/socket";

export default function Chat() {

  const [messages, setMessages] = useState([]);

  const [text, setText] = useState("");

  const [error, setError] = useState("");

  const [sending, setSending] = useState(false);

  useEffect(() => {

    api.get("/chat/messages")

      .then(r =>
        setMessages(
          Array.isArray(r.data)
            ? r.data
            : r.data.messages || []
        )
      )

      .catch(e =>
        setError(
          e.response?.data?.message ||
          "Chat history API not connected"
        )
      );

    socket.connect();

    socket.on("message:new", x => {
      setMessages(old => {
        if (x._id && old.some(message => message._id === x._id)) {
          return old;
        }
        return [...old, x];
      });

    });

    return () => {

      socket.off("message:new");

      socket.disconnect();

    };

  }, []);

  async function send(e) {

    e.preventDefault();

    if (!text.trim() || sending) return;

    setError("");
    setSending(true);

    try {

      const response = await api.post(
        "/chat/messages",
        { message: text }
      );

      const newMessages = response.data.messages || [];
      setMessages(old => {
        const ids = new Set(old.map(message => message._id));
        return [
          ...old,
          ...newMessages.filter(message => !ids.has(message._id))
        ];
      });

      setText("");

    } catch (requestError) {

      setError(
        requestError.response?.data?.message ||
        "Could not get an AI reply. Please try again."
      );

    } finally {
      setSending(false);
    }

  }

  return (

    <>

      <div className="heading">

        <div>

          <small>COLLABORATION</small>

          <h1>AI chat</h1>

        </div>

      </div>

      {error && (
        <p className="notice">{error}</p>
      )}

      <section className="card chat">

        <div className="messages">

          {messages.map((x, i) => (

            <div
              className="message"
              key={x._id || `${x.createdAt || ""}-${x.sender?._id || ""}-${i}`}
            >

              {x.senderType === "assistant"
                ? "PulseWorks AI"
                : x.sender?.name || "You"}

              <p>
                {x.message || x.content}
              </p>

            </div>

          ))}

          {!messages.length && (

            <div className="empty">
              No messages yet. Start a conversation.
            </div>

          )}

        </div>

        <form onSubmit={send}>

          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Ask PulseWorks AI..."
          />

          <button className="primary" type="submit" disabled={sending}>
            {sending ? "Thinking..." : "Send"}
          </button>

        </form>

      </section>

    </>

  );

}