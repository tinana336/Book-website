// =====================================================
// ONLINE BOOK LIBRARY
// HOME PAGE JAVASCRIPT
// =====================================================

// =====================================================
// 1. OPEN LIBRARY API
// FEATURED BOOKS
// =====================================================

const featuredBooks =
    document.getElementById("featuredBooks");

const loadingBooks =
    document.getElementById("loadingBooks");

const booksError =
    document.getElementById("booksError");


async function loadFeaturedBooks() {

    try {

        loadingBooks.classList.remove("d-none");
        booksError.classList.add("d-none");
        featuredBooks.innerHTML = "";

        const url =
            "https://openlibrary.org/subjects/fiction.json" +
            "?limit=6";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `Open Library API Error: ${response.status}`
            );
        }

        const data = await response.json();

        loadingBooks.classList.add("d-none");

        if (!data.works || data.works.length === 0) {

            booksError.textContent =
                "No books found.";

            booksError.classList.remove("d-none");

            return;
        }

        data.works.forEach(book => {
            createBookCard(book);
        });

    }

    catch (error) {

        console.error(
            "Featured Books Error:",
            error
        );

        loadingBooks.classList.add("d-none");

        booksError.textContent =
            "Unable to load books. Please try again later.";

        booksError.classList.remove("d-none");
    }
}


// =====================================================
// CREATE FEATURED BOOK CARD
// =====================================================

function createBookCard(book) {

    const title =
        book.title || "Unknown Title";

    const author =
        book.authors &&
        book.authors.length > 0
            ? book.authors[0].name
            : "Unknown Author";

    // Open Library subjects endpoint has no rating info
    const rating = "N/A";

    let image =
        "https://via.placeholder.com/300x450?text=No+Image";

    if (book.cover_id) {

        image =
            `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
    }

    const col =
        document.createElement("div");

    col.className =
        "col-6 col-md-4 col-lg-2";

    col.innerHTML = `
        <div class="book-card">

            <img
                src="${image}"
                alt="${title}"
                onerror="
                    this.src='https://via.placeholder.com/300x450?text=No+Image'
                ">

            <div class="book-info">

                <h5 title="${title}">
                    ${title}
                </h5>

                <p>
                    ${author}
                </p>

                <div class="rating">

                    <i class="bi bi-star-fill"></i>

                    ${rating}

                </div>

            </div>

        </div>
    `;

    featuredBooks.appendChild(col);
}


// =====================================================
// 2. SEARCH
// OPEN LIBRARY API
// =====================================================

async function searchBooks(searchValue) {

    if (!searchValue) {

        alert(
            "Please enter a book or author name."
        );

        return;
    }

    try {

        // Save search term in URL
        const searchUrl =
            "books.html?q=" +
            encodeURIComponent(searchValue);

        window.location.href =
            searchUrl;

    }

    catch (error) {

        console.error(error);

        alert(
            "Something went wrong while searching."
        );
    }
}


// =====================================================
// 3. HERO SEARCH
// =====================================================

const heroSearchForm =
    document.getElementById(
        "heroSearchForm"
    );


if (heroSearchForm) {

    heroSearchForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();

            const value =
                document
                    .getElementById("heroSearch")
                    .value
                    .trim();

            searchBooks(value);
        }
    );
}


// =====================================================
// 4. NAVBAR SEARCH
// =====================================================

const navSearchForm =
    document.getElementById(
        "navSearchForm"
    );


if (navSearchForm) {

    navSearchForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();

            const value =
                document
                    .getElementById("navSearch")
                    .value
                    .trim();

            searchBooks(value);
        }
    );
}


// =====================================================
// 5. LOGIN
// =====================================================

const loginBtn =
    document.getElementById(
        "loginBtn"
    );


if (loginBtn) {

    loginBtn.addEventListener(
        "click",
        function() {

            alert(
                "Login feature will be available soon."
            );

        }
    );
}


// =====================================================
// 6. NEWSLETTER
// =====================================================

const newsletterForm =
    document.getElementById(
        "newsletterForm"
    );


if (newsletterForm) {

    newsletterForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();

            alert(
                "Thank you for subscribing!"
            );

            newsletterForm.reset();

        }
    );
}


// =====================================================
// RUN
// =====================================================

loadFeaturedBooks();