const $ = (s) => document.querySelector(s);
const $bookListing = $("#book-listing");
const $modalEdit = $("#dialog_edit-form");
const $modalDelete = $("#dialog_delete-form");
const escapeHtml = (s = "") => String(s).replace(/[&<>"']/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])
);

async function loadBooks() {
    const res = await fetch("/books");
    const data = await res.json();
    $bookListing.innerHTML = data.map(b => `
        <div data-id="${b.id}" class="book-item items-center rounded-lg sm:flex shadow bg-white">
                <a href="#" style="min-height: 100%; max-width: 178px;">
                    <img class="w-full rounded-lg sm:rounded-none sm:rounded-l-lg" src="/static/img/dummy-book.jpg">
                </a>
                <div class="p-5" style="width: 100%">
                    <h3 class="text-xl font-bold tracking-tight">
                        <a href="#">${escapeHtml(b.title)}</a>
                    </h3>
                    <span class="text-gray-500">${escapeHtml(b.genre ?? "")}</span>
                    <div class="mt-3 mb-4 font-light">
                        <div class="text-gray-500"><b>Author</b> : ${escapeHtml(b.author)}</div>
                        <div class="text-gray-500"><b>Year</b> : ${b.published_year ?? ""}</div>
                    </div>
                    <ul class="flex space-x-4 sm:mt-0" style="float: right;">
                        <li>
                            <button title="Edit" data-id="${b.id}" command="" commandfor="dialog_edit-form" class="btn_edit-icon text-gray-500 hover:text-gray-800">
                                <svg data-id="${b.id}" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="edit-icon size-6">
                                    <path stroke-linecap="round" stroke-linejoin="round"
                                        d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                </svg>
                            </button>
                        </li>
                        <li>
                            <button title="Delete" data-id="${b.id}" command="" commandfor="dialog_delete-form" class="btn_delete-icon text-gray-500 hover:text-gray-800">
                                <svg data-id="${b.id}" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="delete-icon size-6">
                                    <path stroke-linecap="round" stroke-linejoin="round"
                                        d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                </svg>
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
    `).join("");
}

$bookListing.addEventListener("click", async e => {
    const editBookIconClk = e.target.closest('.btn_edit-icon, .edit-icon');
    const deleteBookIconClk = e.target.closest('.btn_delete-icon, .delete-icon');

    if (editBookIconClk) {
        $modalEdit.dataset.bookId = String(editBookIconClk.dataset.id || editBookIconClk.closest('.book-item')?.dataset.id);
        if (!$modalEdit.dataset.bookId) return alert('Missing book id !');

        const res = await fetch(`/books/${encodeURIComponent($modalEdit.dataset.bookId)}`);
        if (!res.ok) return alert('Failed to load book details !');

        const b = await res.json();
        $('#edit-form [name="title"]').value = b.title ?? '';
        $('#edit-form [name="genre"]').value = b.genre ?? '';
        $('#edit-form [name="author"]').value = b.author ?? '';
        $('#edit-form [name="year"]').value = b.published_year ?? '';

        if (typeof $modalEdit.showModal === 'function') {
            $modalEdit.showModal();
        } else {
            $modalEdit.setAttribute('open', '');
        }
    }

    if (deleteBookIconClk) {
        $modalDelete.dataset.bookId = String(deleteBookIconClk.dataset.id || deleteBookIconClk.closest('.book-item')?.dataset.id);
        if (!$modalDelete.dataset.bookId) return alert('Missing book id !');

        const bookTitle = deleteBookIconClk.closest('.book-item')?.querySelector('h3 a')?.textContent?.trim() || '[Unknown name]';
        $modalDelete.querySelector('.book-title').textContent = bookTitle;

        if (typeof $modalDelete.showModal === 'function') {
            $modalDelete.showModal();
        } else {
            $modalDelete.setAttribute('open', '');
        }
    };
});

$("#create-form").addEventListener("submit", async e => {
    e.preventDefault();
    const payload = {
        title: $('#create-form [name="title"]').value.trim(),
        author: $('#create-form [name="author"]').value.trim(),
        published_year: $('#create-form [name="year"]').value ? Number($('#create-form [name="year"]').value) : null,
        genre: $('#create-form [name="genre"]').value.trim() || null,
    };
    const res = await fetch("/books", { method: "POST", headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) return alert("Create failed");
    e.target.reset();
    loadBooks();
});

$("#edit-form").addEventListener("submit", async e => {
    e.preventDefault();

    if (!$modalEdit.dataset.bookId) return alert("Missing book id !");

    const payload = {
        title:  $('#edit-form [name="title"]').value.trim(),
        author: $('#edit-form [name="author"]').value.trim(),
        published_year: $('#edit-form [name="year"]').value ? Number($('#edit-form [name="year"]').value) : null,
        genre:  $('#edit-form [name="genre"]').value.trim() || null,
    };

    const submitBtn = e.submitter || $("#edit-form").querySelector('button[type="submit"]');
    const prevSubmitBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Updating...";

    try {
        const res = await fetch(`/books/${encodeURIComponent($modalEdit.dataset.bookId)}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const msg = await res.text().catch(() => "");
            alert("Update failed" + (msg ? `: ${msg}` : ""));
            return;
        }

        if (typeof $modalEdit.close === "function") $modalEdit.close();
        else $modalEdit.removeAttribute("open");

        await loadBooks();
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = prevSubmitBtnText;
    }
});

$("#delete-form").addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!$modalDelete.dataset.bookId) return alert('Missing book id !');

  // Set action for Delete button.
  const submitBtn = e.submitter || $("#delete-form").querySelector('button[type="submit"]');
  const prevSubmitBtnText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Deleting...';

  try {
    const res = await fetch(`/books/${encodeURIComponent($modalDelete.dataset.bookId)}`, { method: 'DELETE' });
    if (!res.ok) {
      const msg = await res.text().catch(() => '');
      alert('Delete failed' + (msg ? `: ${msg}` : ''));
      return;
    }

    if (typeof $modalDelete.close === 'function') $modalDelete.close();
    else $modalDelete.removeAttribute('open');

    await loadBooks();
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = prevSubmitBtnText;
  }
});

// Tailwind helpers
document.documentElement.classList.add(
    '[&_input.input]:border', '[&_input.input]:rounded-lg', '[&_input.input]:px-3', '[&_input.input]:py-2',
    '[&_th.th]:p-3', '[&_td.td]:p-3',
    '[&_.btn-primary]:bg-red-600', '[&_.btn-primary:hover]:bg-red-500', '[&_.btn-primary]:text-white', '[&_.btn-primary]:rounded-lg', '[&_.btn-primary]:px-4', '[&_.btn-primary]:py-2',
    '[&_.btn-danger]:bg-rose-600', '[&_.btn-danger]:text-white', '[&_.btn-danger]:rounded-lg', '[&_.btn-danger]:px-3', '[&_.btn-danger]:py-1'
);

loadBooks();