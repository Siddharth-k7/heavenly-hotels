const model = require('./app.js')

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        if(req.method === "GET") {
            req.session.redirectUrl = req.originalUrl
        } else {
            req.session.redirectUrl = req.headers.referer  // 👈 listing page URL
        }
        req.flash('error', " You must login first")
        return res.redirect('/user/login')
    }
    next()
}
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl
    }
    next()
}
module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params
    let listing = await model.findById(id)
    if (!res.locals.currUser || !listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", " you don't have the permission ")
        return res.redirect(`/listing/${id}`)

    }
    next()
}

module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params
    let Review = require("./review.js")
    let review = await Review.findById(reviewId)
    if (!review) {
        req.flash("error", "Review does not exist")
        return res.redirect(`/listing/${id}`)
    }
    if (!res.locals.currUser || !review.author.equals(res.locals.currUser._id)) {
        req.flash("error", " you don't have the permission ")
        return res.redirect(`/listing/${id}`)

    }
    next()
}
