if (process.env.NODE_ENV !== "production") {
    require('dotenv').config() 
}
const express = require('express')
const app = express()  
const path = require('path')  
const mongoose = require('mongoose')
const model = require('./app.js')
const ejsMate = require('ejs-mate')
const asyncWrap = require('./utils/Asyncwrap.js')
const ExpressError = require('./utils/ExpressError.js')
const Review = require('./review.js')
const listing = require('./router/listing.js')
const review = require('./router/review.js')
const session = require('express-session')
const MongoStore = require('connect-mongo')
const flash = require('connect-flash')
const passport = require('passport')
const LocalStrategy = require('passport-local')
const User = require('./models/user.js')
const user = require('./router/user.js')
const { categories, categoryNames, addCategoryMeta } = require('./utils/listingCategories.js')

const port = process.env.PORT || 5300
const dbUrl = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/airbnb"

if (process.env.NODE_ENV !== 'production') {
  app.listen(port, () => {
    console.log(`Server is listening on port ${port}`)
  })
}

module.exports = app
main().then((res) => {
  console.log(res)
}).catch((res) => {
  console.log(res)
})
async function main() {
  await mongoose.connect(dbUrl)
}
app.use(express.urlencoded({ extended: true }))

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.static(path.join(__dirname, 'public')))

app.engine('ejs', ejsMate)

app.use(session({
  secret: process.env.SESSION_SECRET || "devsecret",
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URL || "mongodb://127.0.0.1:27017/airbnb",
    touchAfter: 24 * 3600
  }),
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true
  }
}))




app.use(passport.initialize())
app.use(passport.session())
passport.use(new LocalStrategy(User.authenticate()))
passport.serializeUser(User.serializeUser())
passport.deserializeUser(User.deserializeUser())

app.use(flash())
app.use((req, res, next) => {
  res.locals.success = req.flash("success")
  res.locals.error = req.flash("error")
  res.locals.currUser = req.user
  res.locals.redirectUrl = req.session.redirectUrl
  next()
})


app.get("/", asyncWrap(async (req, res) => {
  const search = req.query.search ? req.query.search.trim() : ""
  const category = categoryNames.includes(req.query.category) ? req.query.category : ""
  const query = {}

  if (search) {
    const searchRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    query.$or = [
      { title: searchRegex },
      { location: searchRegex },
      { country: searchRegex },
      { description: searchRegex },
    ]
  }

  let datas = await model.find(query).populate('owner')
  datas = datas.map(addCategoryMeta)

  if (category) {
    datas = datas.filter((listing) => listing.category === category)
  }

  res.render('listing/home.ejs', { datas, search, category, categories })
}))

app.use('/listing', listing)
app.use('/listing/:id/reviews', review)
app.use('/user', user)





app.all(/(.*)/, (req, res, next) => {
  next(new ExpressError(404, "Page not found"))
})
app.use((err, req, res, next) => {
  let { status = 500, message = "Something went wrong" } = err
  res.status(status).render('listing/error.ejs', { err })
})
