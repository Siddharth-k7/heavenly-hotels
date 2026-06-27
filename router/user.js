const express = require("express")
const router = express.Router()

const User = require('../models/user.js')
const mongoose = require('mongoose')

const asyncWrap = require('../utils/Asyncwrap.js')
const passport = require('passport')
const { saveRedirectUrl } = require('../middleware.js')

router.get('/signup', (req, res) => {
    res.render('user/signup.ejs')
})
router.post('/signup', asyncWrap(async (req, res) => {
    try {
        let { email, username, password } = req.body
        let user = new User({
            email,
            username
        })
        await User.register(user, password)
        req.login(user,function(err){
            if(err){
                return next(err)
            }
            req.flash('success', 'welcome to airbnb')
            res.redirect('/')
        })
    } catch (err) {
        req.flash('error', err.message)
        res.redirect('/user/signup')
    }


}))
router.get('/login', (req, res) => {
    res.render('user/login.ejs')
})
router.post('/login',saveRedirectUrl, passport.authenticate('local', { failureRedirect: '/user/login', failureFlash: { message: "Invalid username or password." } }), async (req, res) => {
    let redirectUrl = res.locals.redirectUrl || '/'
    req.flash('success', 'Login successfull')
    res.redirect(redirectUrl)
})
router.get('/logout', (req, res) => {
    req.logout(function(err) {
        if (err) {
            return next(err);
        }
        req.flash('success', 'Logged out successfully')
        res.redirect('/');
    });
})


// Add this at the bottom of user.js
module.exports = router