const $ = (s) => document.querySelector(s);
const $bookListing = $("#book-listing");

const escapeHtml = (s = "") => String(s).replace(/[&<>"']/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])
);

async function loadBooks() {
    const res = await fetch("/books");
    const data = await res.json();
    $bookListing.innerHTML = data.map(b => `
        <div>
            <h1>${escapeHtml(b.title)}</h1>
            <p>${escapeHtml(b.genre ?? "")}</p>
            <p>${escapeHtml(b.author)}</p>
            <p>${b.published_year ?? ""}</p>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
            </svg>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
        </div>`).join("");
}

$("#createForm").addEventListener("submit", async e => {
    e.preventDefault();
    const payload = {
        title: $("#title").value.trim(),
        author: $("#author").value.trim(),
        published_year: $("#year").value ? Number($("#year").value) : null,
        genre: $("#genre").value.trim() || null,
    };
    const res = await fetch("/books", { method: "POST", headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) return alert("Create failed");
    e.target.reset(); 
    loadBooks();
});

// $bookListing.addEventListener("click", async e=>{
//   if(e.target.matches(".btn-danger")){
//     const id = e.target.dataset.id;
//     if(!confirm(`Delete #${id}?`)) return;
//     const res = await fetch(`/books/${id}`,{method:"DELETE"});
//     if(!res.ok) return alert("Delete failed");
//     loadBooks();
//   }
// });

// Tailwind helpers
document.documentElement.classList.add(
    '[&_input.input]:border', '[&_input.input]:rounded-lg', '[&_input.input]:px-3', '[&_input.input]:py-2',
    '[&_th.th]:p-3', '[&_td.td]:p-3',
    '[&_.btn-primary]:bg-indigo-600', '[&_.btn-primary]:text-white', '[&_.btn-primary]:rounded-lg', '[&_.btn-primary]:px-4', '[&_.btn-primary]:py-2',
    '[&_.btn-danger]:bg-rose-600', '[&_.btn-danger]:text-white', '[&_.btn-danger]:rounded-lg', '[&_.btn-danger]:px-3', '[&_.btn-danger]:py-1'
);
// loadBooks();