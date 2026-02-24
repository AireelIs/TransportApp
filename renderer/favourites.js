const { ipcRenderer } = require('electron');

document.addEventListener("DOMContentLoaded", () => {
  loadFavourites();

  const list = document.getElementById("favouriteList");
  if (!list) return;

  list.addEventListener("click", function (event) {

    const button = event.target.closest("button");
    if (!button) return;

    const id = button.dataset.id;

    // delete favourite
    if (button.classList.contains("delete-btn")) {
      ipcRenderer.send('delete-favourite', Number(id));
      loadFavourites();
    }

    // edit favourite
    if (button.classList.contains("edit-btn")) {

      const parent = button.closest(".favourite-item");

      const nameSpan = parent.querySelector(".stop-name");
      const noteSpan = parent.querySelector(".note-text");

      const currentName = nameSpan.textContent;
      const currentNote = noteSpan.textContent;

      // swap text for inputs
      const nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.value = currentName;
      nameInput.className = "edit-input";

      const noteInput = document.createElement("input");
      noteInput.type = "text";
      noteInput.value = currentNote;
      noteInput.className = "edit-input";

      nameSpan.replaceWith(nameInput);
      noteSpan.replaceWith(noteInput);

      nameInput.focus();

      // swap edit button for save
      const saveBtn = document.createElement("button");
      saveBtn.textContent = "Save";
      saveBtn.className = "action-btn save-btn";

      button.replaceWith(saveBtn);

      saveBtn.addEventListener("click", () => {
        const updatedName = nameInput.value.trim();
        const updatedNote = noteInput.value.trim();

        if (!updatedName) return;

        ipcRenderer.send('update-favourite', {
          id: Number(id),
          nickname: updatedName,
          note: updatedNote
        });

        loadFavourites();
      });
    }

    // view eta for this stop
    if (button.classList.contains("view-btn")) {
      window.location.href = `index.html?stopId=${id}`;
    }

  });
});

// grab favourites from storage
async function loadFavourites() {
  const favourites = await ipcRenderer.invoke('load-favourites');

  const list = document.getElementById("favouriteList");
  const emptyState = document.getElementById("emptyState");

  if (!list) return;

  list.innerHTML = "";

  // show empty message if none saved
  if (!favourites || favourites.length === 0) {
    if (emptyState) emptyState.style.display = "block";
    return;
  }

  if (emptyState) emptyState.style.display = "none";

  // display each favourite
  favourites.forEach(item => {
    const div = document.createElement("div");
    div.className = "favourite-item";

    div.innerHTML = `
      <div class="favourite-item-header">
        <span class="stop-name">${item.nickname}</span>
        <span class="stop-id">${item.stopName}</span>
      </div>

      <div class="favourite-note">
        <span class="note-text">${item.note || ""}</span>
      </div>

      <div class="favourite-item-actions">
        <button class="action-btn view-btn" data-id="${item.stopId}">View</button>
        <button class="action-btn edit-btn" data-id="${item.id}">Edit</button>
        <button class="action-btn delete-btn" data-id="${item.id}">Delete</button>
      </div>
    `;

    list.appendChild(div);
  });
}
