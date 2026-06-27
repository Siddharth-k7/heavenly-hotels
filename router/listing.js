const express = require("express")
const router = express.Router()

const model = require('../app.js')
const mongoose = require('mongoose')

const asyncWrap = require('../utils/Asyncwrap.js')
const ExpressError = require('../utils/ExpressError.js')
const Review = require('../review.js')
const passport = require('passport')
const { isLoggedIn, isOwner } = require('../middleware.js')
const multer = require('multer')
const { storage } = require('../CloudConfig.js')
const upload = multer({ storage })
const { categories, categoryNames, inferCategory } = require('../utils/listingCategories.js')





router.get('/create', isLoggedIn, (req, res) => {
    res.render('listing/create.ejs', { categories })
})
router.post('/create', isLoggedIn, upload.single('image'), asyncWrap(async (req, res) => {
    let url = req.file.path
    let filename = req.file.filename
    let { title, description, price, location, country, category } = req.body
    category = categoryNames.includes(category) ? category : "Trending"

    let data = await model.create({ title: title, description: description, price: price, location: location, country: country, category: category, image: { url: url, filename: filename } })
    data.owner = req.user._id
    await data.save()
    req.flash('success', 'Listing created successfully')
    res.redirect('/')
}))
router.get('/edit/:id', isLoggedIn, asyncWrap(async (req, res) => {
    let { id } = req.params
    const list = await model.findById(id)
    if (!list) {
        req.flash('error', 'Listing does not exist')
        return res.redirect('/')
    }
    if (!list.category) {
        list.category = inferCategory(list)
    }

    res.render('listing/edit.ejs', { list, categories })
}))
router.post('/edit/:id', isLoggedIn, isOwner, upload.single('image'), asyncWrap(async (req, res) => {
    let { id } = req.params
    let { title, description, price, location, country, category } = req.body
    category = categoryNames.includes(category) ? category : "Trending"
    let list = await model.findById(id)
    list.title = title
    list.description = description
    list.price = price
    list.location = location
    list.country = country
    list.category = category
    if(typeof req.file !== "undefined"){
    let url = req.file.path
    let filename = req.file.filename
    list.image = { url, filename }
    }
    await list.save()

    req.flash('success', 'Listing updated successfully')
    res.redirect('/')
}))


router.get('/delete/:id', isLoggedIn, isOwner, asyncWrap(async (req, res) => {
    let { id } = req.params
    await model.deleteOne({ _id: id })
    res.redirect('/')
}))
router.get('/:id', asyncWrap(async (req, res) => {
    let { id } = req.params

    // avoid cast errors by validating the id format first
    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash('error', 'Listing does not exist')
        return res.redirect('/')
    }

    let data = await model.findById(id).populate({ path: 'reviews', populate: { path: 'author' } }).populate('owner')

    if (!data) {

        req.flash('error', 'Listing does not exist')
        return res.redirect('/')
    }

    console.log(data)
    res.render('listing/show.ejs', { data, reviews: data.reviews })
}))



module.exports = router
