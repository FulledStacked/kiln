(async function () {
  const form = document.getElementById("idea-form");
  const input = document.getElementById("idea-text");
  const list = document.getElementById("idea-list");
  const refreshBtn = document.getElementById("refresh-btn");
  const clearBtn = document.getElementById("clear-btn");

  document.getElementById("year").textContent = new Date().getFullYear();

  let ideas = null;
  try {
    const db = await Kiln.open("kiln-demo");
    ideas = db.collection("ideas");
  } catch (err) {
    list.innerHTML = `<li style="color:#8b3a2f">No se pudo abrir IndexedDB: ${err.message}</li>`;
    return;
  }

  async function render() {
    const items = await ideas.all();
    if (items.length === 0) {
      list.innerHTML = `<li class="muted">No ideas yet. Add one above.</li>`;
      return;
    }
    list.innerHTML = items.map(item => `
      <li class="idea-item">
        <span>${escapeHtml(item.text || "")}</span>
        <button data-id="${escapeHtml(item.id)}">Delete</button>
      </li>
    `).join("");
    list.querySelectorAll("button[data-id]").forEach(btn => {
      btn.addEventListener("click", async () => {
        await ideas.delete(btn.dataset.id);
        render();
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    await ideas.put({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text });
    input.value = "";
    render();
  });

  refreshBtn.addEventListener("click", render);
  clearBtn.addEventListener("click", async () => {
    if (!confirm("Clear all ideas?")) return;
    await ideas.clear();
    render();
  });

  render();
})();
