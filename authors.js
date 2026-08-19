
const authors = [
    { name: "Paulo Coelho", key: "", workCount: null },
    { name: "George Orwell", key: "", workCount: null },
    { name: "J. K. Rowling", key: "", workCount: null },
    { name: "J. R. R. Tolkien", key: "", workCount: null },
    { name: "Agatha Christie", key: "", workCount: null },
    { name: "Dan Brown", key: "", workCount: null },
    { name: "Harper Lee", key: "", workCount: null },
    { name: "Mark Manson", key: "", workCount: null },
    { name: "Yuval Noah Harari", key: "", workCount: null },
    { name: "Stephen King", key: "", workCount: null },
    { name: "Jane Austen", key: "", workCount: null },
    { name: "Hermann Hesse", key: "", workCount: null }
];


let filteredAuthors = [...authors];

let currentPage = 1;

const authorsPerPage = 12;

let selectedLetter = "All";


const authorCards =
    document.getElementById(
        "authorCards"
    );

const authorsPagination =
    document.getElementById(
        "authorsPagination"
    );

const authorStatus =
    document.getElementById(
        "authorStatus"
    );

const authorsLoading =
    document.getElementById(
        "authorsLoading"
    );

const authorsError =
    document.getElementById(
        "authorsError"
    );


async function loadAuthorsData() {

    authorsLoading.classList.remove(
        "d-none"
    );


    const requests =
        authors.map(
            async author => {

                try {

                    const url =
                        "https://openlibrary.org/search/authors.json?q=" +
                        encodeURIComponent(
                            author.name
                        );


                    const response =
                        await fetch(
                            url
                        );


                    if (!response.ok) {

                        throw new Error(
                            `Failed to load ${author.name}`
                        );

                    }


                    const data =
                        await response.json();


                    if (
                        data.docs &&
                        data.docs.length > 0
                    ) {

                        const exactMatch =
                            data.docs.find(
                                item =>
                                    item.name &&
                                    item.name
                                        .toLowerCase() ===
                                    author.name
                                        .toLowerCase()
                            );


                        const result =
                            exactMatch ||
                            data.docs[0];


                        author.key =
                            result.key || "";


                        author.workCount =
                            result.work_count || 0;


                        author.topWork =
                            result.top_work ||
                            "";

                    }

                    else {

                        author.workCount =
                            0;

                    }

                }
                catch (error) {

                    console.log(
                        `Error loading ${author.name}:`,
                        error
                    );


                    author.workCount =
                        0;

                }

            }
        );


    await Promise.allSettled(
        requests
    );


    authorsLoading.classList.add(
        "d-none"
    );


    applyFilters();

}


function getAuthorImage(
    author
) {

    if (
        !author.key
    ) {

        return null;

    }


    return (
        "https://covers.openlibrary.org/a/olid/" +
        author.key +
        "-M.jpg"
    );

}


function renderAuthors() {

    authorCards.innerHTML =
        "";


    const totalAuthors =
        filteredAuthors.length;


    const totalPages =
        Math.max(
            1,
            Math.ceil(
                totalAuthors /
                authorsPerPage
            )
        );


    if (
        currentPage >
        totalPages
    ) {

        currentPage =
            totalPages;

    }


    const start =
        (
            currentPage - 1
        ) *
        authorsPerPage;


    const end =
        start +
        authorsPerPage;


    const pageAuthors =
        filteredAuthors.slice(
            start,
            end
        );


    if (
        totalAuthors === 0
    ) {

        authorStatus.textContent =
            "No authors found";

    }

    else {

        authorStatus.textContent =
            `Showing ${start + 1}–${Math.min(
                end,
                totalAuthors
            )} of ${totalAuthors} authors`;

    }


    pageAuthors.forEach(
        author => {

            const col =
                document.createElement(
                    "div"
                );


            col.className =
                "col-6 col-md-4 col-xl-2";


            const image =
                getAuthorImage(
                    author
                );


            const booksText =

                author.workCount === null

                    ? "Loading..."

                    : `${Number(
                        author.workCount
                    ).toLocaleString(
                        "en-US"
                    )} Books`;


            col.innerHTML = `

                <div class="author-card">

                    ${
                        image

                            ? `

                                <img
                                    class="author-photo"
                                    src="${image}"
                                    alt="${author.name}"
                                    onerror="
                                        this.outerHTML =
                                        '<div class=&quot;author-photo-fallback&quot;><i class=&quot;bi bi-person&quot;></i></div>'
                                    "
                                >

                            `

                            : `

                                <div class="author-photo-fallback">

                                    <i class="bi bi-person"></i>

                                </div>

                            `
                    }


                    <h4
                        title="${author.name}"
                    >

                        ${author.name}

                    </h4>


                    <p>

                        ${booksText}

                    </p>


                    <button
                        class="view-author-btn"
                        data-author="${author.name}">

                        View Books

                    </button>

                </div>

            `;


            authorCards.appendChild(
                col
            );

        }
    );


    document
        .querySelectorAll(
            ".view-author-btn"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        goToAuthorBooks(
                            button.dataset.author
                        );

                    }
                );

            }
        );


    renderPagination(
        totalPages
    );

}


function renderPagination(
    totalPages
) {

    authorsPagination.innerHTML =
        "";


    if (
        totalPages <= 1
    ) {

        return;

    }


    const previous =
        document.createElement(
            "button"
        );


    previous.className =
        "author-page-btn";


    previous.innerHTML =
        `<i class="bi bi-chevron-left"></i>`;


    previous.disabled =
        currentPage === 1;


    previous.addEventListener(
        "click",
        () => {

            if (
                currentPage > 1
            ) {

                currentPage--;

                renderAuthors();

                window.scrollTo({
                    top: 300,
                    behavior: "smooth"
                });

            }

        }
    );


    authorsPagination.appendChild(
        previous
    );


    for (
        let i = 1;
        i <= totalPages;
        i++
    ) {

        const button =
            document.createElement(
                "button"
            );


        button.className =
            "author-page-btn";


        if (
            i === currentPage
        ) {

            button.classList.add(
                "active"
            );

        }


        button.textContent =
            i;


        button.addEventListener(
            "click",
            () => {

                currentPage =
                    i;


                renderAuthors();


                window.scrollTo({
                    top: 300,
                    behavior: "smooth"
                });

            }
        );


        authorsPagination.appendChild(
            button
        );

    }


    const next =
        document.createElement(
            "button"
        );


    next.className =
        "author-page-btn";


    next.innerHTML =
        `<i class="bi bi-chevron-right"></i>`;


    next.disabled =
        currentPage === totalPages;


    next.addEventListener(
        "click",
        () => {

            if (
                currentPage <
                totalPages
            ) {

                currentPage++;

                renderAuthors();


                window.scrollTo({
                    top: 300,
                    behavior: "smooth"
                });

            }

        }
    );


    authorsPagination.appendChild(
        next
    );

}


function applyFilters() {

    const searchValue =
        document
            .getElementById(
                "authorSearch"
            )
            .value
            .trim()
            .toLowerCase();


    const sortValue =
        document
            .getElementById(
                "authorSort"
            )
            .value;


    const range =
        document
            .querySelector(
                'input[name="bookRange"]:checked'
            )
            .value;


    filteredAuthors =
        authors.filter(
            author => {

                const name =
                    author.name
                        .toLowerCase();


                if (
                    searchValue &&
                    !name.includes(
                        searchValue
                    )
                ) {

                    return false;

                }


                if (
                    selectedLetter !==
                    "All"
                ) {

                    if (
                        !author.name
                            .toUpperCase()
                            .startsWith(
                                selectedLetter
                            )
                    ) {

                        return false;

                    }

                }


                const count =
                    Number(
                        author.workCount ||
                        0
                    );


                if (
                    range === "1-5" &&
                    !(
                        count >= 1 &&
                        count <= 5
                    )
                ) {

                    return false;

                }


                if (
                    range === "6-10" &&
                    !(
                        count >= 6 &&
                        count <= 10
                    )
                ) {

                    return false;

                }


                if (
                    range === "11-20" &&
                    !(
                        count >= 11 &&
                        count <= 20
                    )
                ) {

                    return false;

                }


                if (
                    range === "20+" &&
                    count <= 20
                ) {

                    return false;

                }


                return true;

            }
        );


    if (
        sortValue === "name"
    ) {

        filteredAuthors.sort(
            (a, b) =>
                a.name.localeCompare(
                    b.name
                )
        );

    }


    else if (
        sortValue === "books"
    ) {

        filteredAuthors.sort(
            (a, b) =>
                (
                    b.workCount ||
                    0
                ) -
                (
                    a.workCount ||
                    0
                )
        );

    }


    else if (
        sortValue === "popular"
    ) {

        filteredAuthors.sort(
            (a, b) =>
                (
                    b.workCount ||
                    0
                ) -
                (
                    a.workCount ||
                    0
                )
        );

    }


    currentPage =
        1;


    renderAuthors();

}


function createAlphabet() {

    const alphabet =
        document.getElementById(
            "alphabet"
        );


    const letters = [
        "All",
        ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    ];


    letters.forEach(
        letter => {

            const button =
                document.createElement(
                    "button"
                );


            button.className =
                "letter-btn";


            if (
                letter === "All"
            ) {

                button.classList.add(
                    "active"
                );

            }


            button.textContent =
                letter;


            button.addEventListener(
                "click",
                () => {

                    selectedLetter =
                        letter;


                    document
                        .querySelectorAll(
                            ".letter-btn"
                        )
                        .forEach(
                            item => {

                                item.classList.remove(
                                    "active"
                                );

                            }
                        );


                    button.classList.add(
                        "active"
                    );


                    applyFilters();

                }
            );


            alphabet.appendChild(
                button
            );

        }
    );

}


function goToAuthorBooks(
    authorName
) {

    localStorage.setItem(
        "searchQuery",
        `author:${authorName}`
    );


    window.location.href =
        "books.html";

}


document
    .getElementById(
        "authorSearch"
    )
    .addEventListener(
        "input",
        applyFilters
    );


document
    .getElementById(
        "authorSort"
    )
    .addEventListener(
        "change",
        applyFilters
    );


document
    .querySelectorAll(
        'input[name="bookRange"]'
    )
    .forEach(
        radio => {

            radio.addEventListener(
                "change",
                applyFilters
            );

        }
    );


document
    .getElementById(
        "clearAuthorFilters"
    )
    .addEventListener(
        "click",
        () => {

            document
                .getElementById(
                    "authorSearch"
                )
                .value =
                "";


            document
                .getElementById(
                    "authorSort"
                )
                .value =
                "popular";


            document
                .querySelector(
                    'input[name="bookRange"][value="all"]'
                )
                .checked =
                true;


            selectedLetter =
                "All";


            document
                .querySelectorAll(
                    ".letter-btn"
                )
                .forEach(
                    button => {

                        button.classList.toggle(
                            "active",
                            button.textContent ===
                            "All"
                        );

                    }
                );


            applyFilters();

        }
    );


document
    .getElementById(
        "navSearchForm"
    )
    .addEventListener(
        "submit",
        event => {

            event.preventDefault();


            const query =
                document
                    .getElementById(
                        "navSearch"
                    )
                    .value
                    .trim();


            if (
                !query
            ) {

                return;

            }


            localStorage.setItem(
                "searchQuery",
                query
            );


            window.location.href =
                "books.html";

        }
    );


document
    .getElementById(
        "loginBtn"
    )
    .addEventListener(
        "click",
        () => {

            alert(
                "Login feature will be available soon."
            );

        }
    );


document
    .getElementById(
        "newsletterForm"
    )
    .addEventListener(
        "submit",
        event => {

            event.preventDefault();


            alert(
                "Thank you for subscribing!"
            );


            event.target.reset();

        }
    );


createAlphabet();


renderAuthors();


loadAuthorsData();