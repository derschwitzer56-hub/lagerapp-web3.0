// DARK MODE dauerhaft aktiv
document.body.classList.add("dark-theme");

// Referenzen
const nameInput = document.getElementById("editTextName");
const descInput = document.getElementById("editTextBeschreibung");
const searchInput = document.getElementById("editTextSearch");
const addButton = document.getElementById("buttonAdd");
const artikelListe = document.getElementById("recyclerViewArtikel");

// Datenbankfunktionen
function loadArtikel() {
    const data = localStorage.getItem("artikel");
    return data ? JSON.parse(data) : [];
}

function saveArtikelList(liste) {
    localStorage.setItem("artikel", JSON.stringify(liste));
}

function addArtikel(artikel) {
    const liste = loadArtikel();
    artikel.id = Date.now();
    liste.push(artikel);
    saveArtikelList(liste);
}

function deleteArtikel(id) {
    let liste = loadArtikel();
    liste = liste.filter(a => a.id !== id);
    saveArtikelList(liste);
}

function renderArtikel(liste) {
    artikelListe.innerHTML = "";

    if (liste.length === 0) {
        artikelListe.innerHTML = "<p>Keine Artikel gefunden.</p>";
        return;
    }

    liste.forEach(artikel => {
        const div = document.createElement("div");
        div.className = "card";

        div.innerHTML = `
            <div id="view-${artikel.id}">
                <h3>${artikel.name}</h3>
                <p>${artikel.beschreibung}</p>
                <button onclick="startEdit(${artikel.id})">✏️ Bearbeiten</button>
                <button onclick="handleDelete(${artikel.id})">🗑️ Löschen</button>
            </div>
            <div id="edit-${artikel.id}" style="display: none;">
                <input id="edit-name-${artikel.id}" value="${artikel.name}" />
                <input id="edit-beschr-${artikel.id}" value="${artikel.beschreibung}" />
                <button onclick="saveEdit(${artikel.id})">💾 Speichern</button>
                <button onclick="cancelEdit(${artikel.id})">❌ Abbrechen</button>
            </div>
        `;
        artikelListe.appendChild(div);
    });
}

function handleAdd() {
    const name = nameInput.value.trim();
    const beschreibung = descInput.value.trim();

    if (!name && !beschreibung) {
        alert("Bitte Name oder Beschreibung eingeben");
        return;
    }

    const liste = loadArtikel();

    // Duplikate prüfen (Name oder Beschreibung)
    const bereitsVorhanden = liste.some(a =>
        a.name.toLowerCase() === name.toLowerCase() ||
        a.beschreibung.toLowerCase() === beschreibung.toLowerCase()
    );

    if (bereitsVorhanden) {
        alert("Ein Artikel mit diesem Namen oder dieser Beschreibung existiert bereits!");
        return;
    }

    const artikel = {
        name: name || "Artikel_" + Date.now(),
        beschreibung: beschreibung
    };

    addArtikel(artikel);
    nameInput.value = "";
    descInput.value = "";
    renderArtikel(loadArtikel());
}

function handleDelete(id) {
    if (confirm("Willst du diesen Artikel wirklich löschen?")) {
        deleteArtikel(id);
        renderArtikel(loadArtikel());
    }
}

function startEdit(id) {
    document.getElementById(`view-${id}`).style.display = "none";
    document.getElementById(`edit-${id}`).style.display = "block";
}

function cancelEdit(id) {
    document.getElementById(`edit-${id}`).style.display = "none";
    document.getElementById(`view-${id}`).style.display = "block";
}

function saveEdit(id) {
    const newName = document.getElementById(`edit-name-${id}`).value.trim();
    const newDesc = document.getElementById(`edit-beschr-${id}`).value.trim();

    if (!newName && !newDesc) {
        alert("Name oder Beschreibung darf nicht leer sein.");
        return;
    }

    let artikelList = loadArtikel();
    const index = artikelList.findIndex(a => a.id === id);
    if (index === -1) return;

    // Duplikatprüfung beim Bearbeiten
    const konflikt = artikelList.some((a, i) =>
        i !== index &&
        (a.name.toLowerCase() === newName.toLowerCase() ||
         a.beschreibung.toLowerCase() === newDesc.toLowerCase())
    );

    if (konflikt) {
        alert("Ein anderer Artikel hat bereits diesen Namen oder diese Beschreibung.");
        return;
    }

    artikelList[index].name = newName || "Artikel_" + Date.now();
    artikelList[index].beschreibung = newDesc;
    saveArtikelList(artikelList);
    renderArtikel(artikelList);
}

// Suche
searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    const liste = loadArtikel();
    const gefiltert = liste.filter(a =>
        a.name.toLowerCase().includes(query) ||
        a.beschreibung.toLowerCase().includes(query)
    );
    renderArtikel(gefiltert);
});

// Initialisierung
addButton.addEventListener("click", handleAdd);
renderArtikel(loadArtikel());
