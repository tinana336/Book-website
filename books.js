// =====================================================
// BOOKS PAGE
// OPEN LIBRARY API
// =====================================================


// =====================================================
// VARIABLES
// =====================================================

const booksContainer =
    document.getElementById("booksContainer");

const loading =
    document.getElementById("loading");

const errorMessage =
    document.getElementById("errorMessage");

const noResults =
    document.getElementById("noResults");

const resultTitle =
    document.getElementById("resultTitle");

const resultCount =
    document.getElementById("resultCount");

const pagination =
    document.getElementById("pagination");

const bookSearchForm =
    document.getElementById("bookSearchForm");

const bookSearch =
    document.getElementById("bookSearch");

const navSearchForm =
    document.getElementById("navSearchForm");

const navSearch =
    document.getElementById("navSearch");

const sortBooks =
    document.getElementById("sortBooks");

const clearFilters =
    document.getElementById("clearFilters");


// =====================================================
// SETTINGS
// =====================================================

let currentPage = 1;

const booksPerPage = 12;

let currentQuery = "";

let allBooks = [];

let selectedCategories = [];

let selectedLanguage = "";

let selectedRating = 0;


// =====================================================
// LOAD BOOKS
// =====================================================

async function loadBooks(
    query = "",
    page = 1
) {

    try {

        showLoading();

        currentQuery = query;

        currentPage = page;

        let searchQuery =
            query || "popular books";


        // =============================================
        // CATEGORY FILTER
        // =============================================

        if (
            selectedCategories.length > 0
        ) {

            const categoryQuery =
                selectedCategories
                    .map(category =>
                        `subject:${category}`
                    )
                    .join(" OR ");

            searchQuery +=
                " " +
                categoryQuery;
        }


        // =============================================
        // LANGUAGE FILTER
        // =============================================

        if (selectedLanguage) {

            searchQuery +=
                ` language:${selectedLanguage}`;
        }


        // =============================================
        // PAGINATION
        // =============================================

        const start =
            (page - 1) *
            booksPerPage;


        // =============================================
        // OPEN LIBRARY API
        // =============================================

        const url =
            "https://openlibrary.org/search.json" +
            "?q=" +
            encodeURIComponent(searchQuery) +
            "&limit=" +
            booksPerPage +
            "&offset=" +
            start +
            "&fields=" +
            "key,title,author_name,cover_i,first_publish_year,ratings_average";


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                `Open Library API Error: ${response.status}`
            );
        }


        const data =
            await response.json();


        allBooks =
            data.docs || [];


        hideLoading();

        errorMessage.classList.add(
            "d-none"
        );


        // =============================================
        // TITLE
        // =============================================

        if (currentQuery) {

            resultTitle.textContent =
                `Search Results for "${currentQuery}"`;

        }

        else if (
            selectedCategories.length > 0
        ) {

            resultTitle.textContent =
                "Filtered Books";

        }

        else {

            resultTitle.textContent =
                "All Books";
        }


        // =============================================
        // COUNT
        // =============================================

        resultCount.textContent =
            `${data.numFound || 0} books found`;


        // =============================================
        // DISPLAY
        // =============================================

        applyRatingFilter();


        // =============================================
        // PAGINATION
        // =============================================

        createPagination(
            data.numFound || 0
        );

    }

    catch (error) {

        console.error(
            "Books API Error:",
            error
        );

        hideLoading();

        booksContainer.innerHTML = "";

        errorMessage.textContent =
            "Unable to load books. Please try again later.";

        errorMessage.classList.remove(
            "d-none"
        );

        noResults.classList.add(
            "d-none"
        );
    }
}


// =====================================================
// DISPLAY BOOKS
// =====================================================

function displayBooks(books) {

    booksContainer.innerHTML = "";

    noResults.classList.add(
        "d-none"
    );


    if (
        !books ||
        books.length === 0
    ) {

        noResults.classList.remove(
            "d-none"
        );

        return;
    }


    books.forEach(book => {

        createBookCard(book);

    });
}


// =====================================================
// CREATE BOOK CARD
// =====================================================

function createBookCard(book) {

    const title =
        book.title ||
        "Unknown Title";


    const author =
        book.author_name &&
        book.author_name.length > 0
            ? book.author_name[0]
            : "Unknown Author";


    const year =
        book.first_publish_year ||
        "Unknown";


    const rating =
        book.ratings_average
            ? Number(
                book.ratings_average
            ).toFixed(1)
            : "N/A";


    let image =
        "https://via.placeholder.com/300x450?text=No+Image";


    if (book.cover_i) {

        image =
            `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`;
    }


    const bookId =
        book.key
            ? book.key.replace(
                "/works/",
                ""
            )
            : "";


    const col =
        document.createElement("div");


    col.className =
        "col-6 col-md-4";


    col.innerHTML = `

        <div class="book-card">

            <div class="book-image-container">

                <img
                    src="${image}"
                    alt="${title}"
                    onerror="
                        this.src='https://via.placeholder.com/300x450?text=No+Image'
                    ">


                <button
                    class="favorite-button"
                    onclick="addFavorite('${bookId}')">

                    <i class="bi bi-heart"></i>

                </button>

            </div>


            <div class="book-info">

                <h5 title="${title}">
                    ${title}
                </h5>


                <p class="author">
                    ${author}
                </p>


                <div class="book-meta">

                    <span>

                        <i class="bi bi-calendar3"></i>

                        ${year}

                    </span>


                    <span class="rating">

                        <i class="bi bi-star-fill"></i>

                        ${rating}

                    </span>

                </div>


                <button
                    class="details-btn"
                    onclick="viewBook('${bookId}')">

                    View Details

                    <i class="bi bi-arrow-right"></i>

                </button>

            </div>

        </div>
    `;


    booksContainer.appendChild(col);
}


// =====================================================
// SEARCH
// =====================================================

function performSearch(value) {

    if (!value) {

        alert(
            "Please enter a book name."
        );

        return;
    }


    selectedCategories = [];

    selectedLanguage = "";

    selectedRating = 0;


    document
        .querySelectorAll(".category-filter")
        .forEach(checkbox => {

            checkbox.checked = false;

        });


    document
        .querySelectorAll(".language-filter")
        .forEach(radio => {

            radio.checked = false;

        });


    document
        .querySelectorAll(".rating-btn")
        .forEach(button => {

            button.classList.remove(
                "selected"
            );

        });


    // Update URL

    const newUrl =
        "books.html?q=" +
        encodeURIComponent(value);


    window.history.pushState(
        {},
        "",
        newUrl
    );


    loadBooks(
        value,
        1
    );
}


// =====================================================
// PAGE SEARCH
// =====================================================

if (bookSearchForm) {

    bookSearchForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();

            const value =
                bookSearch.value.trim();

            performSearch(value);

        }
    );
}


// =====================================================
// NAVBAR SEARCH
// =====================================================

if (navSearchForm) {

    navSearchForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();

            const value =
                navSearch.value.trim();

            performSearch(value);

        }
    );
}


// =====================================================
// CATEGORY FILTER
// =====================================================

document
    .querySelectorAll(".category-filter")
    .forEach(checkbox => {

        checkbox.addEventListener(
            "change",
            function() {

                selectedCategories =
                    Array.from(
                        document.querySelectorAll(
                            ".category-filter:checked"
                        )
                    ).map(
                        checkbox =>
                            checkbox.value
                    );


                loadBooks(
                    currentQuery,
                    1
                );

            }
        );

    });


// =====================================================
// LANGUAGE FILTER
// =====================================================

document
    .querySelectorAll(".language-filter")
    .forEach(radio => {

        radio.addEventListener(
            "change",
            function() {

                selectedLanguage =
                    this.value;


                loadBooks(
                    currentQuery,
                    1
                );

            }
        );

    });


// =====================================================
// RATING FILTER
// =====================================================

document
    .querySelectorAll(".rating-btn")
    .forEach(button => {

        button.addEventListener(
            "click",
            function() {

                document
                    .querySelectorAll(
                        ".rating-btn"
                    )
                    .forEach(btn => {

                        btn.classList.remove(
                            "selected"
                        );

                    });


                this.classList.add(
                    "selected"
                );


                selectedRating =
                    Number(
                        this.dataset.rating
                    );


                applyRatingFilter();

            }
        );

    });


// =====================================================
// APPLY RATING FILTER
// =====================================================

function applyRatingFilter() {

    let filteredBooks =
        [...allBooks];


    if (selectedRating > 0) {

        filteredBooks =
            filteredBooks.filter(book => {

                return (
                    book.ratings_average &&
                    Number(
                        book.ratings_average
                    ) >= selectedRating
                );

            });
    }


    displayBooks(
        filteredBooks
    );
}


// =====================================================
// SORT
// =====================================================

if (sortBooks) {

    sortBooks.addEventListener(
        "change",
        function() {

            const value =
                this.value;


            let sortedBooks =
                [...allBooks];


            if (value === "title") {

                sortedBooks.sort(
                    (a, b) =>
                        (
                            a.title || ""
                        ).localeCompare(
                            b.title || ""
                        )
                );

            }


            if (value === "author") {

                sortedBooks.sort(
                    (a, b) =>
                        (
                            a.author_name?.[0] || ""
                        ).localeCompare(
                            b.author_name?.[0] || ""
                        )
                );

            }


            if (
                selectedRating > 0
            ) {

                sortedBooks =
                    sortedBooks.filter(
                        book =>
                            book.ratings_average &&
                            Number(
                                book.ratings_average
                            ) >= selectedRating
                    );
            }


            displayBooks(
                sortedBooks
            );

        }
    );
}


// =====================================================
// CLEAR FILTERS
// =====================================================

if (clearFilters) {

    clearFilters.addEventListener(
        "click",
        function() {

            selectedCategories = [];

            selectedLanguage = "";

            selectedRating = 0;


            document
                .querySelectorAll(
                    ".category-filter"
                )
                .forEach(checkbox => {

                    checkbox.checked =
                        false;

                });


            document
                .querySelectorAll(
                    ".language-filter"
                )
                .forEach(radio => {

                    radio.checked =
                        false;

                });


            document
                .querySelectorAll(
                    ".rating-btn"
                )
                .forEach(button => {

                    button.classList.remove(
                        "selected"
                    );

                });


            loadBooks(
                currentQuery,
                1
            );

        }
    );
}


// =====================================================
// PAGINATION
// =====================================================

function createPagination(
    totalBooks
) {

    pagination.innerHTML = "";


    const totalPages =
        Math.min(
            Math.ceil(
                totalBooks /
                booksPerPage
            ),
            20
        );


    if (totalPages <= 1) {

        return;
    }


    // Previous

    const previous =
        document.createElement(
            "button"
        );


    previous.className =
        "page-btn";


    previous.innerHTML =
        `<i class="bi bi-chevron-left"></i>`;


    previous.disabled =
        currentPage === 1;


    previous.onclick = () => {

        if (currentPage > 1) {

            loadBooks(
                currentQuery,
                currentPage - 1
            );

            window.scrollTo({
                top: 500,
                behavior: "smooth"
            });

        }

    };


    pagination.appendChild(
        previous
    );


    // Page numbers

    for (
        let i = 1;
        i <= totalPages;
        i++
    ) {

        if (
            i > 5 &&
            i < totalPages
        ) {

            continue;
        }


        const button =
            document.createElement(
                "button"
            );


        button.className =
            "page-btn";


        if (
            i === currentPage
        ) {

            button.classList.add(
                "active"
            );

        }


        button.textContent =
            i;


        button.onclick = () => {

            loadBooks(
                currentQuery,
                i
            );


            window.scrollTo({
                top: 500,
                behavior: "smooth"
            });

        };


        pagination.appendChild(
            button
        );

    }


    // Next

    const next =
        document.createElement(
            "button"
        );


    next.className =
        "page-btn";


    next.innerHTML =
        `<i class="bi bi-chevron-right"></i>`;


    next.disabled =
        currentPage >= totalPages;


    next.onclick = () => {

        if (
            currentPage < totalPages
        ) {

            loadBooks(
                currentQuery,
                currentPage + 1
            );


            window.scrollTo({
                top: 500,
                behavior: "smooth"
            });

        }

    };


    pagination.appendChild(
        next
    );
}


// =====================================================
// FAVORITES
// =====================================================

function addFavorite(bookId) {

    if (!bookId) {

        return;
    }


    let favorites =
        JSON.parse(
            localStorage.getItem(
                "favorites"
            )
        ) || [];


    if (
        !favorites.includes(bookId)
    ) {

        favorites.push(
            bookId
        );


        localStorage.setItem(
            "favorites",
            JSON.stringify(
                favorites
            )
        );


        alert(
            "Book added to favorites ❤️"
        );

    }

    else {

        alert(
            "This book is already in your favorites."
        );

    }
}


// =====================================================
// VIEW BOOK DETAILS
// =====================================================

function viewBook(bookId) {

    if (!bookId) {

        return;
    }


    localStorage.setItem(
        "selectedBook",
        bookId
    );


    window.location.href =
        "book-details.html";
}


// =====================================================
// LOADING
// =====================================================

function showLoading() {

    loading.classList.remove(
        "d-none"
    );


    booksContainer.innerHTML = "";


    noResults.classList.add(
        "d-none"
    );


    errorMessage.classList.add(
        "d-none"
    );
}


function hideLoading() {

    loading.classList.add(
        "d-none"
    );
}


// =====================================================
// LOGIN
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
// READ SEARCH FROM HOME
// =====================================================

function getSearchFromURL() {

    const params =
        new URLSearchParams(
            window.location.search
        );


    return (
        params.get("q") || ""
    );
}


// =====================================================
// START
// =====================================================

const urlSearch =
    getSearchFromURL();


if (urlSearch) {

    bookSearch.value =
        urlSearch;

    navSearch.value =
        urlSearch;

    loadBooks(
        urlSearch,
        1
    );

}

else {

    loadBooks();

}