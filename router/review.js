const express = require('express')
const router = express.Router({ mergeParams: true })
const asyncWrap = require('../utils/Asyncwrap.js')
const ExpressError = require('../utils/ExpressError.js')
const Review = require('../review.js')
const model = require('../app.js')
const { isLoggedIn, isReviewAuthor } = require('../middleware.js')


router.post('/', isLoggedIn, asyncWrap(async (req, res) => {
    let { id } = req.params
    let { rating, comment } = req.body
    let list = await model.findById(id)
    let review = new Review({ rating: rating, comment: comment })

    review.author = req.user._id
    list.reviews.push(review)
    await review.save()
    await list.save()
    res.redirect(`/listing/${id}`)

}))

router.get('/:reviewId/edit', isLoggedIn, isReviewAuthor, asyncWrap(async (req, res) => {
    let { id, reviewId } = req.params
    let review = await Review.findById(reviewId)

    if (!review) {
        req.flash('error', 'Review does not exist')
        return res.redirect(`/listing/${id}`)
    }

    res.render('listing/editReview.ejs', { review, listingId: id })
}))

router.post('/:reviewId/edit', isLoggedIn, isReviewAuthor, asyncWrap(async (req, res) => {
    let { id, reviewId } = req.params
    let { rating, comment } = req.body

    await Review.findByIdAndUpdate(reviewId, { rating, comment }, { runValidators: true })
    req.flash('success', 'Review updated successfully')
    res.redirect(`/listing/${id}`)
}))

router.get('/:reviewId/delete', isLoggedIn, isReviewAuthor, asyncWrap(async (req, res) => {
    let { id, reviewId } = req.params;
    await model.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);
    res.redirect(`/listing/${id}`);
}))




module.exports = router
