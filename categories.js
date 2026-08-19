
const categories = [
    {
        name: "Fiction",
        slug: "fiction",
        count: null,
        icon: "bi-book",
        color: "purple"
    },
    {
        name: "Business",
        slug: "business",
        count: null,
        icon: "bi-briefcase",
        color: "red"
    },
    {
        name: "Science",
        slug: "science",
        count: null,
        icon: "bi-beaker",
        color: "blue"
    },
    {
        name: "Technology",
        slug: "technology",
        count: null,
        icon: "bi-pc-display",
        color: "green"
    },
    {
        name: "History",
        slug: "history",
        count: null,
        icon: "bi-bank",
        color: "gold"
    },
    {
        name: "Fantasy",
        slug: "fantasy",
        count: null,
        icon: "bi-magic",
        color: "purple"
    },
    {
        name: "Biography",
        slug: "biography",
        count: null,
        icon: "bi-person",
        color: "orange"
    },
    {
        name: "Self Help",
        slug: "self_help",
        count: null,
        icon: "bi-heart",
        color: "teal"
    },
    {
        name: "Romance",
        slug: "romance",
        count: null,
        icon: "bi-heart",
        color: "pink"
    },
    {
        name: "Mystery",
        slug: "mystery",
        count: null,
        icon: "bi-search",
        color: "indigo"
    },
    {
        name: "Children",
        slug: "children",
        count: null,
        icon: "bi-emoji-smile",
        color: "gold"
    },
    {
        name: "Poetry",
        slug: "poetry",
        count: null,
        icon: "bi-feather",
        color: "purple"
    }
];




const categoryMenu =
    document.getElementById("categoryMenu");

const categoryCards =
    document.getElementById("categoryCards");

const categorySort =
    document.getElementById("categorySort");

const categoryStatus =
    document.getElementById("categoryStatus");

const featuredBtn =
    document.getElementById("featuredBtn");

const advancedSearchBtn =
    document.getElementById("advancedSearchBtn");

const navSearchForm =
    document.getElementById("navSearchForm");

const navSearch =
    document.getElementById("navSearch");

const loginBtn =
    document.getElementById("loginBtn");

const newsletterForm =
    document.getElementById("newsletterForm");




let activeCategory = "all";

let showingFeatured = false;




function formatCount(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "...";

    }

    return Number(value)
        .toLocaleString("en-US");

}




function delay(ms) {

    return new Promise(
        resolve => {

            setTimeout(
                resolve,
                ms
            );

        }
    );

}




async function loadCategoriesData() {

    for (
        const category
        of categories
    ) {

        try {

            const url =
                `https://openlibrary.org/subjects/${category.slug}.json?limit=1`;


            console.log(
                "Loading category:",
                category.name
            );


            const response =
                await fetch(url);


            if (!response.ok) {

                throw new Error(
                    `HTTP Error ${response.status}`
                );

            }


            const data =
                await response.json();


            category.count =
                data.work_count || 0;


            console.log(
                category.name,
                category.count
            );


            refreshPage();


        }
        catch (error) {

            console.error(
                `Error loading ${category.name}:`,
                error
            );


            category.count =
                0;


            refreshPage();

        }


   
        await delay(1100);

    }

}



function refreshPage() {

    renderMenu(
        activeCategory
    );


    if (
        showingFeatured
    ) {

        const featured =
            getFeaturedCategories();

        renderCards(
            featured
        );

        return;

    }


    if (
        activeCategory !== "all"
    ) {

        const selected =
            categories.find(
                category =>
                    category.slug ===
                    activeCategory
            );


        if (selected) {

            renderCards(
                [selected]
            );

        }

        return;

    }


    renderCards(
        getSortedCategories()
    );

}


function renderMenu(
    active = "all"
) {

    categoryMenu.innerHTML =
        "";




    const all =
        document.createElement(
            "div"
        );


    all.className =
        "category-menu-item " +
        (
            active === "all"
                ? "active"
                : ""
        );


    all.innerHTML = `

        <i class="bi bi-grid"></i>

        <span>
            All Categories
        </span>

        <span class="count">
            ${categories.length}
        </span>

    `;


    all.addEventListener(
        "click",
        function () {

            activeCategory =
                "all";

            showingFeatured =
                false;


            renderMenu(
                "all"
            );


            renderCards(
                getSortedCategories()
            );


            categoryStatus.textContent =
                "Showing all categories";

        }
    );


    categoryMenu.appendChild(
        all
    );



    categories.forEach(
        category => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "category-menu-item " +
                (
                    active ===
                    category.slug

                        ? "active"
                        : ""
                );


            const countText =

                category.count === null

                    ? "..."

                    : formatCount(
                        category.count
                    );


            item.innerHTML = `

                <i class="bi ${category.icon}"></i>

                <span>
                    ${category.name}
                </span>

                <span class="count">
                    ${countText}
                </span>

            `;


            item.addEventListener(
                "click",
                function () {

                    activeCategory =
                        category.slug;

                    showingFeatured =
                        false;


                    renderMenu(
                        category.slug
                    );


                    renderCards(
                        [category]
                    );


                    categoryStatus.textContent =
                        `Showing ${category.name}`;

                }
            );


            categoryMenu.appendChild(
                item
            );

        }
    );

}


function renderCards(
    items
) {

    categoryCards.innerHTML =
        "";


    if (
        !items ||
        items.length === 0
    ) {

        categoryCards.innerHTML = `

            <div class="col-12">

                <div
                    class="alert alert-light text-center">

                    No categories found.

                </div>

            </div>

        `;

        return;

    }


    items.forEach(
        category => {

            const col =
                document.createElement(
                    "div"
                );


            col.className =
                "col-6 col-md-4";


            const bookCountText =

                category.count === null

                    ? "Loading..."

                    : `${formatCount(
                        category.count
                    )} Books`;


            col.innerHTML = `

                <div class="category-card-page">

                    <div
                        class="cat-icon ${category.color}">

                        <i
                            class="bi ${category.icon}">
                        </i>

                    </div>


                    <h4>

                        ${category.name}

                    </h4>


                    <p>

                        ${bookCountText}

                    </p>


                    <button
                        class="view-category-btn"
                        data-category="${category.slug}"
                        data-name="${category.name}">

                        View Books

                    </button>

                </div>

            `;


            categoryCards.appendChild(
                col
            );

        }
    );




    document
        .querySelectorAll(
            ".view-category-btn"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    function () {

                        const category =
                            this.dataset.category;


                        const name =
                            this.dataset.name;


                        goToBooks(
                            category,
                            name
                        );

                    }
                );

            }
        );

}




function getSortedCategories() {

    const data =
        [...categories];


    const sortValue =
        categorySort.value;




    if (
        sortValue === "name"
    ) {

        data.sort(
            (a, b) => {

                return a.name.localeCompare(
                    b.name
                );

            }
        );

    }



    else if (
        sortValue === "count"
    ) {

        data.sort(
            (a, b) => {

                const countA =
                    a.count === null
                        ? -1
                        : a.count;


                const countB =
                    b.count === null
                        ? -1
                        : b.count;


                return (
                    countB -
                    countA
                );

            }
        );

    }



    else if (
        sortValue === "popular"
    ) {

        data.sort(
            (a, b) => {

                const countA =
                    a.count === null
                        ? -1
                        : a.count;


                const countB =
                    b.count === null
                        ? -1
                        : b.count;


                return (
                    countB -
                    countA
                );

            }
        );

    }


    return data;

}



function getFeaturedCategories() {

    return [...categories]

        .sort(
            (a, b) => {

                return (
                    (b.count || 0) -
                    (a.count || 0)
                );

            }
        )

        .slice(
            0,
            6
        );

}




function goToBooks(
    category,
    categoryName
) {


    localStorage.setItem(
        "selectedCategory",
        category
    );



    localStorage.setItem(
        "selectedCategoryName",
        categoryName
    );


    localStorage.setItem(
        "searchQuery",
        `subject:${category}`
    );


    window.location.href =
        "books.html";

}


categorySort.addEventListener(
    "change",
    function () {

        activeCategory =
            "all";

        showingFeatured =
            false;


        renderMenu(
            "all"
        );


        renderCards(
            getSortedCategories()
        );


        categoryStatus.textContent =
            "Showing all categories";

    }
);



featuredBtn.addEventListener(
    "click",
    function () {

        showingFeatured =
            true;

        activeCategory =
            "all";


        const featured =
            getFeaturedCategories();


        renderMenu(
            "all"
        );


        renderCards(
            featured
        );


        categoryStatus.textContent =
            "Showing featured categories";

    }
);



advancedSearchBtn.addEventListener(
    "click",
    function () {

        navSearch.focus();


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }
);




navSearchForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const query =
            navSearch.value
                .trim();


        if (!query) {

            alert(
                "Please enter a book or author name."
            );

            return;

        }


        localStorage.removeItem(
            "selectedCategory"
        );

        localStorage.removeItem(
            "selectedCategoryName"
        );


        localStorage.setItem(
            "searchQuery",
            query
        );


        window.location.href =
            "books.html";

    }
);




loginBtn.addEventListener(
    "click",
    function () {

        alert(
            "Login feature will be available soon."
        );

    }
);



newsletterForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        alert(
            "Thank you for subscribing!"
        );


        newsletterForm.reset();

    }
);





renderMenu(
    "all"
);


renderCards(
    categories
);



categoryStatus.textContent =
    "Showing all categories";



loadCategoriesData();