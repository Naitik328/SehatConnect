const sendMessage = async (text) => {
  const res = await fetch("http://localhost:3000/chat/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify({ content: text }),
  });

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");

    for (const part of parts.slice(0, -1)) {
      if (part.startsWith("data: ")) {
        const data = JSON.parse(part.replace("data: ", ""));
        setMessages((prev) => [...prev, { role: "assistant", content: data.text }]);
      }
    }
    buffer = parts[parts.length - 1];
  }
};
