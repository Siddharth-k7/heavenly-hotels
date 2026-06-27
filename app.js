const { type } = require('node:os');
const Review = require('./review.js')

const mongoose = require("mongoose");

const Schema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    image: {
        url: {
            type: String,
            default: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTh8fHRyYXZlbHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=2070&q=80",
            set: (v) => v === "" ? "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTh8fHRyYXZlbHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=2070&q=80" : v,
        },
        filename: {
            type: String,
        },
    },

    country: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ["Trending", "Home", "Rooms", "Hotel", "Pool", "City", "Mountain City", "Castle"],
        default: "Trending"
    },
    reviews: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Review"
        },
    ],
    owner:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
})

Schema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } })
    }
})
const model = mongoose.model("model", Schema)
module.exports = model

