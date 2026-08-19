const loadingFavorites = document.getElementById("loadingFavorites");
const emptyFavorites = document.getElementById("emptyFavorites");
const favoritesGrid = document.getElementById("favoritesGrid");
const favoritesCount = document.getElementById("favoritesCount");
const readingCount = document.getElementById("readingCount");
const readCount = document.getElementById("readCount");
const sortSelect = document.getElementById("sortSelect");
const clearAllBtn = document.getElementById("clearAllBtn");

let favoriteBooksData = [];

async function loadFavoriteBooks() {
    loadingFavorites.classList.remove("d-none");
    emptyFavorites.classList.add("d-none");
    favoritesGrid.innerHTML = "";

    const favoriteIds = JSON.parse(localStorage.getItem("favorites")) || [];

    if (favoriteIds.length === 0) {
        loadingFavorites.classList.add("d-none");
        emptyFavorites.classList.remove("d-none");
        updateCounts();
        return;
    }

    favoriteBooksData = [];

    for (let i = 0; i < favoriteIds.length; i++) {
        const bookInfo = await fetchOneBook(favoriteIds[i]);
        if (bookInfo) {
            favoriteBooksData.push(bookInfo);
        }
    }

    loadingFavorites.classList.add("d-none");
    updateCounts();
    sortAndDisplay();
}

async function fetchOneBook(bookId) {
    try {
        const url = "https://openlibrary.org/works/" + bookId + ".json";
        const response = await fetch(url);
        const book = await response.json();

        let coverUrl = "https://via.placeholder.com/300x450?text=No+Image";
        if (book.covers && book.covers.length > 0) {
            coverUrl = "https://covers.openlibrary.org/b/id/" + book.covers[0] + "-M.jpg";
        }

        const searchUrl = "https://openlibrary.org/search.json?q=key:/works/" + bookId;
        const searchResponse = await fetch(searchUrl);
        const searchData = await searchResponse.json();

        let authorName = "Unknown Author";
        let year = "N/A";

        if (searchData.docs && searchData.docs.length > 0) {
            const info = searchData.docs[0];

            if (info.author_name && info.author_name.length > 0) {
                authorName = info.author_name[0];
            }

            if (info.first_publish_year) {
                year = info.first_publish_year;
            }
        }

        return {
            id: bookId,
            title: book.title,
            coverUrl: coverUrl,
            authorName: authorName,
            year: year
        }
    }
    catch (error) {
        console.log(error);
        return null;
    }
}

function sortAndDisplay() {
    favoritesGrid.innerHTML = "";

    let sortedBooks = favoriteBooksData.slice();

    if (sortSelect.value === "alpha") {
        sortedBooks.sort((a, b) => a.title.localeCompare(b.title));
    }
    else {
        sortedBooks.reverse();
    }

    sortedBooks.forEach((book) => {
        displayFavoriteCard(book.id, book.title, book.coverUrl, book.authorName, book.year);
    });
}

function getBookStatus(bookId) {
    const statusData = JSON.parse(localStorage.getItem("bookStatus")) || {};
    return statusData[bookId] || "";
}

function setBookStatus(bookId, status) {
    const statusData = JSON.parse(localStorage.getItem("bookStatus")) || {};

    if (statusData[bookId] === status) {
        delete statusData[bookId]
    }
    else {
        statusData[bookId] = status
    }

    localStorage.setItem("bookStatus", JSON.stringify(statusData));
}

function updateCounts() {
    const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    const statusData = JSON.parse(localStorage.getItem("bookStatus")) || {};

    let readingTotal = 0;
    let readTotal = 0;

    favorites.forEach((id) => {
        if (statusData[id] === "reading") {
            readingTotal++;
        }
        else if (statusData[id] === "read") {
            readTotal++;
        }
    });

    favoritesCount.textContent = favorites.length;
    readingCount.textContent = readingTotal;
    readCount.textContent = readTotal;

    if (favorites.length === 0) {
        emptyFavorites.classList.remove("d-none");
    }
}

function displayFavoriteCard(bookId, title, coverUrl, authorName, year) {
    const col = document.createElement("div");
    col.className = "col-lg-4 col-md-6";

    let currentStatus = getBookStatus(bookId);

    col.innerHTML =
        "<div class='fav-book-card'>" +
        "<button class='remove-fav' data-id='" + bookId + "'>" +
        "<i class='bi bi-x-lg'></i>" +
        "</button>" +
        "<img src='" + coverUrl + "' alt='" + title + "'>" +
        "<h6>" + title + "</h6>" +
        "<p class='fav-author'>" + authorName + "</p>" +
        "<p class='fav-year'>Published: " + year + "</p>" +
        "<div class='status-buttons'>" +
        "<button class='btn-status" + (currentStatus === "reading" ? " active" : "") + "' data-status='reading' data-id='" + bookId + "'>" +
        "<i class='bi bi-book'></i> Reading" +
        "</button>" +
        "<button class='btn-status" + (currentStatus === "read" ? " active" : "") + "' data-status='read' data-id='" + bookId + "'>" +
        "<i class='bi bi-check-circle'></i> Read" +
        "</button>" +
        "</div>" +
        "</div>";

    favoritesGrid.appendChild(col);
}

favoritesGrid.addEventListener("click", function (e) {
    if (e.target.closest(".remove-fav")) {
        const button = e.target.closest(".remove-fav");
        const bookId = button.getAttribute("data-id");

        let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
        favorites = favorites.filter(id => id !== bookId);
        localStorage.setItem("favorites", JSON.stringify(favorites));

        favoriteBooksData = favoriteBooksData.filter(book => book.id !== bookId);

        button.closest(".col-lg-4").remove();

        updateCounts();
    }

    if (e.target.closest(".btn-status")) {
        const button = e.target.closest(".btn-status");
        const bookId = button.getAttribute("data-id");
        const status = button.getAttribute("data-status");

        setBookStatus(bookId, status);

        const card = button.closest(".fav-book-card");
        const allStatusButtons = card.querySelectorAll(".btn-status");

        allStatusButtons.forEach((btn) => btn.classList.remove("active"));

        if (getBookStatus(bookId) === status) {
            button.classList.add("active")
        }

        updateCounts();
    }
});

sortSelect.addEventListener("change", function () {
    sortAndDisplay();
});

clearAllBtn.addEventListener("click", function () {
    localStorage.removeItem("favorites");
    localStorage.removeItem("bookStatus");
    favoriteBooksData = [];
    favoritesGrid.innerHTML = "";
    updateCounts();
});

loadFavoriteBooks();