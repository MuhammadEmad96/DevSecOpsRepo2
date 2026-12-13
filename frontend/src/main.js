// UI logic: search notes and list the results.
const form = document.getElementById('search-form');
const results = document.getElementById('results');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const term = document.getElementById('search').value;
  const res = await fetch(`/api/notes/search?q=${encodeURIComponent(term)}`);
  const data = await res.json();
  results.replaceChildren(
    ...(data.results || []).map((note) => {
      const li = document.createElement('li');
      li.textContent = `${note.title} (${note.created})`;
      return li;
    }),
  );
});
