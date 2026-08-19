const loadingBook = document.getElementById("loadingBook");
const bookError = document.getElementById("bookError");
const bookContent = document.getElementById("bookContent");

const bookCover = document.getElementById("bookCover");
const bookGenre = document.getElementById("bookGenre");
const bookTitle = document.getElementById("bookTitle");
const bookAuthor = document.getElementById("bookAuthor");
const bookYear = document.getElementById("bookYear");
const bookPages = document.getElementById("bookPages");
const bookLanguage = document.getElementById("bookLanguage");
const bookDescription = document.getElementById("bookDescription");
const bookSubjects = document.getElementById("bookSubjects");
const authorBio = document.getElementById("authorBio");
const breadcrumbTitle = document.getElementById("breadcrumbTitle");
const favoriteBtn = document.getElementById("favoriteBtn");
const authorNameCard = document.getElementById("authorNameCard");
const shareBtn = document.getElementById("shareBtn");
const viewAuthorBooksBtn = document.getElementById("viewAuthorBooksBtn");
const authorIcon = document.getElementById("authorIcon");

const bookId = localStorage.getItem("selectedBook");

async function loadBookDetails() {
    if (!bookId) {
        loadingBook.classList.add("d-none");
        bookError.classList.remove("d-none");
        return;
    }

    try {
        const url = "https://openlibrary.org/works/" + bookId + ".json";
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch book details");
        }

        const data = await response.json();

        loadingBook.classList.add("d-none");
        bookContent.classList.remove("d-none");

        displayBookDetails(data);
        loadEditionDetails();
    }
    catch (error) {
        console.log(error);
        loadingBook.classList.add("d-none");
        bookError.classList.remove("d-none");
    }
}

function displayBookDetails(book) {
    bookTitle.textContent = book.title || "Unknown Title";
    breadcrumbTitle.textContent = book.title || "Book";

    if (book.covers && book.covers.length > 0) {
        bookCover.src = "https://covers.openlibrary.org/b/id/" + book.covers[0] + "-L.jpg";
    } else {
        bookCover.src = "https://via.placeholder.com/300x450?text=No+Image";
    }

    if (book.authors && book.authors.length > 0) {
        loadAuthorInfo(book.authors[0].author.key);
    } else {
        bookAuthor.textContent = "Unknown Author";
        authorBio.textContent = "No author information available.";
    }

    if (book.first_publish_date) {
        bookYear.textContent = "First published: " + book.first_publish_date;
    }

    if (book.description) {
        if (typeof book.description === "string") {
            bookDescription.textContent = book.description;
        } else {
            bookDescription.textContent = book.description.value;
        }
    } else {
        bookDescription.textContent = "No description available for this book.";
    }

    if (book.subjects && book.subjects.length > 0) {
        book.subjects.slice(0, 5).forEach(subject => {
            const span = document.createElement("span");
            span.className = "badge bg-secondary me-1 mb-1";
            span.textContent = subject;
            bookSubjects.appendChild(span);
        });

        bookGenre.textContent = book.subjects[0];
    }
    checkIfFavorite(bookId);
}

async function loadAuthorInfo(authorKey) {
    try {
        const url = "https://openlibrary.org" + authorKey + ".json";
        const response = await fetch(url);
        const data = await response.json();

        bookAuthor.textContent = data.name || "Unknown Author";
        authorNameCard.textContent = data.name || "Unknown Author";


        if (data.photos && data.photos.length > 0) {
            authorIcon.outerHTML = "<img src='https://covers.openlibrary.org/a/id/" + data.photos[0] + "-M.jpg' style='width: 80px; height: 80px; border-radius: 50%; object-fit: cover;'>";
        }

        if (data.bio) {
            if (typeof data.bio === "string") {
                authorBio.textContent = data.bio;
            } else {
                authorBio.textContent = data.bio.value;
            }
        } else {
            authorBio.textContent = "No biography available for this author.";
        }
         viewAuthorBooksBtn.href = "https://openlibrary.org" + authorKey;
        viewAuthorBooksBtn.classList.remove("d-none");
    }
    catch (error) {
        console.log(error);
        bookAuthor.textContent = "Unknown Author";
        authorBio.textContent = "No author information available.";
    }
}

async function loadEditionDetails() {
    try {
        const url = "https://openlibrary.org/works/" + bookId + "/editions.json";
        const response = await fetch(url);
        const data = await response.json();

        const editionWithPages = data.entries.find(edition => edition.number_of_pages);
        const editionWithLanguage = data.entries.find(edition => edition.languages);
        const editionWithCover = data.entries.find(edition => edition.covers && edition.covers.length > 0);

        if (editionWithPages) {
            bookPages.textContent = editionWithPages.number_of_pages + " pages";
        } else {
            bookPages.textContent = "Pages: N/A";
        }

        if (editionWithLanguage) {
            const langCode = editionWithLanguage.languages[0].key.replace("/languages/", "");
            bookLanguage.textContent = langCode.toUpperCase();
        } else {
            bookLanguage.textContent = "Language: N/A";
        }

        if (bookCover.src.includes("No+Image") && editionWithCover) {
            bookCover.src = "https://covers.openlibrary.org/b/id/" + editionWithCover.covers[0] + "-L.jpg";
        }
    }
    catch (error) {
        console.log(error);
        bookPages.textContent = "Pages: N/A";
        bookLanguage.textContent = "Language: N/A";
    }
}

function addFavorite(id) {
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    if (!favorites.includes(id)) {
        favorites.push(id);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        favoriteBtn.innerHTML = "<i class='bi bi-heart-fill'></i> Added to Favorites";
        favoriteBtn.classList.add("btn-success");
        favoriteBtn.classList.remove("btn-primary");
    } else {
        favoriteBtn.innerHTML = "<i class='bi bi-heart-fill'></i> Already in Favorites";
    }
}

favoriteBtn.addEventListener("click", function () {
    addFavorite(bookId);
});
shareBtn.addEventListener("click", function () {
    if (navigator.share) {
        navigator.share({
            title: bookTitle.textContent,
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
    }
});
function checkIfFavorite(id) {
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    if (favorites.includes(id)) {
        favoriteBtn.innerHTML = "<i class='bi bi-heart-fill'></i> Already in Favorites";
        favoriteBtn.classList.add("btn-success");
        favoriteBtn.classList.remove("btn-primary");
    }
}

loadBookDetails();