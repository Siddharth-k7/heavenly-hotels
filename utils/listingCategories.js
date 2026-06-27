const categories = [
    {
        name: "Trending",
        icon: "fa-solid fa-fire",
        keywords: ["trending", "luxury", "paradise", "retreat", "island", "oasis", "villa"],
    },
    {
        name: "Home",
        icon: "fa-solid fa-house",
        keywords: ["home", "house", "cottage", "bungalow", "brownstone", "apartment", "loft", "cabin"],
    },
    {
        name: "Rooms",
        icon: "fa-solid fa-bed",
        keywords: ["room", "rooms", "bed", "studio", "suite"],
    },
    {
        name: "Hotel",
        icon: "fa-solid fa-hotel",
        keywords: ["hotel", "lodge", "resort", "stay"],
    },
    {
        name: "Pool",
        icon: "fa-solid fa-person-swimming",
        keywords: ["pool", "swimming", "infinity pool"],
    },
    {
        name: "City",
        icon: "fa-solid fa-tree-city",
        keywords: ["city", "downtown", "urban", "tokyo", "new york", "boston", "miami", "amsterdam", "dubai"],
    },
    {
        name: "Mountain City",
        icon: "fa-solid fa-mountain-city",
        keywords: ["mountain", "ski", "chalet", "aspen", "alps", "banff", "highlands", "tahoe"],
    },
    {
        name: "Castle",
        icon: "fa-brands fa-fort-awesome",
        keywords: ["castle", "historic castle", "fort"],
    },
]

const categoryNames = categories.map((category) => category.name)

const getCategoryByName = (name) => {
    return categories.find((category) => category.name === name) || categories[0]
}

const inferCategory = (listing) => {
    if (listing.category && categoryNames.includes(listing.category)) {
        return listing.category
    }

    const searchableText = [
        listing.title,
        listing.description,
        listing.location,
        listing.country,
    ].filter(Boolean).join(" ").toLowerCase()

    const priority = ["Castle", "Pool", "Mountain City", "City", "Hotel", "Rooms", "Home", "Trending"]
    const matchedCategory = priority.find((categoryName) => {
        const category = getCategoryByName(categoryName)
        return category.keywords.some((keyword) => searchableText.includes(keyword))
    })

    return matchedCategory || "Trending"
}

const addCategoryMeta = (listing) => {
    const listingObject = listing.toObject ? listing.toObject() : listing
    const categoryName = inferCategory(listingObject)

    return {
        ...listingObject,
        category: categoryName,
        categoryMeta: getCategoryByName(categoryName),
    }
}

module.exports = {
    categories,
    categoryNames,
    getCategoryByName,
    inferCategory,
    addCategoryMeta,
}
