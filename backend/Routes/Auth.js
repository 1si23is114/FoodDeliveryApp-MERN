const express = require('express')
const User = require('../models/User')
const Order = require('../models/Orders')
const router = express.Router()
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs')
var jwt = require('jsonwebtoken');
const axios = require('axios')
const { execFile } = require('child_process')
const { promisify } = require('util')
const execFileAsync = promisify(execFile)
const fetch = require('../middleware/fetchdetails');
const jwtSecret = process.env.JWT_SECRET || "development-only-change-this-secret"
// var foodItems= require('../index').foodData;
// require("../index")
//Creating a user and storing data to MongoDB Atlas, No Login Requiered
router.post('/createuser', [
    body('email').isEmail(),
    body('password').isLength({ min: 5 }),
    body('name').isLength({ min: 3 })
], async (req, res) => {
    let success = false
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success, errors: errors.array() })
    }
    // console.log(req.body)
    // let user = await User.findOne({email:req.body.email})
    const salt = await bcrypt.genSalt(10)
    let securePass = await bcrypt.hash(req.body.password, salt);
    try {
        await User.create({
            name: req.body.name,
            // password: req.body.password,  first write this and then use bcryptjs
            password: securePass,
            email: req.body.email,
            location: req.body.location
        }).then(user => {
            const data = {
                user: {
                    id: user.id
                }
            }
            const authToken = jwt.sign(data, jwtSecret);
            success = true
            res.json({ success, authToken })
        })
            .catch(err => {
                console.log(err);
                res.json({ error: "Please enter a unique value." })
            })
    } catch (error) {
        console.error(error.message)
    }
})

// Authentication a User, No login Requiered
router.post('/login', [
    body('email', "Enter a Valid Email").isEmail(),
    body('password', "Password cannot be blank").exists(),
], async (req, res) => {
    let success = false
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
    }

    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });  //{email:email} === {email}
        if (!user) {
            return res.status(400).json({ success, error: "Try Logging in with correct credentials" });
        }

        const pwdCompare = await bcrypt.compare(password, user.password); // this return true false.
        if (!pwdCompare) {
            return res.status(400).json({ success, error: "Try Logging in with correct credentials" });
        }
        const data = {
            user: {
                id: user.id
            }
        }
        success = true;
        const authToken = jwt.sign(data, jwtSecret);
        res.json({ success, authToken })


    } catch (error) {
        console.error(error.message)
        res.send("Server Error")
    }
})

// Get logged in User details, Login Required.
router.post('/getuser', fetch, async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId).select("-password") // -password will not pick password from db.
        res.send(user)
    } catch (error) {
        console.error(error.message)
        res.send("Server Error")

    }
})
// Get logged in User details, Login Required.
router.post('/getlocation', async (req, res) => {
    try {
        const lat = req.body?.latlong?.lat
        const long = req.body?.latlong?.long
        if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(long))) {
            return res.status(400).json({ location: null, error: "Valid coordinates are required" })
        }

        let location = null
        try {
            const { stdout } = await execFileAsync(
                'curl',
                [
                    '-fsS',
                    '--max-time', '8',
                    '-H', 'User-Agent: FoodDeliveryApp/1.0',
                    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${long}&addressdetails=1`
                ],
                { timeout: 9000 }
            )
            const data = JSON.parse(stdout)
            if (data?.display_name) location = data.display_name
        } catch (error) {
            console.error("Nominatim curl reverse geocoding:", error.message)
        }

        if (!location) {
            try {
                const { data } = await axios.get(
                    `https://nominatim.openstreetmap.org/reverse`,
                    {
                        params: { format: 'jsonv2', lat, lon: long, addressdetails: 1 },
                        timeout: 8000,
                        headers: { 'User-Agent': 'FoodDeliveryApp/1.0' }
                    }
                )
                if (data?.display_name) location = data.display_name
            } catch (error) {
                console.error("Nominatim reverse geocoding:", error.message)
            }
        }

        if (!location) {
            try {
                const { data } = await axios.get(
                    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${long}&localityLanguage=en`,
                    { timeout: 8000 }
                )
                const parts = [
                    data.locality || data.city,
                    data.principalSubdivision,
                    data.countryName
                ].filter(Boolean)
                if (data.postcode) parts.push(data.postcode)
                location = parts.join(", ")
            } catch (error) {
                console.error("Reverse geocoding fallback:", error.message)
            }
        }

        if (!location) {
            location = `Latitude ${Number(lat).toFixed(6)}, Longitude ${Number(long).toFixed(6)}`
        }
        res.send({ location })
    } catch (error) {
        console.error(error.message)
        res.send("Server Error")
    }
})
router.post('/foodData', async (req, res) => {
    try {
        // console.log( JSON.stringify(global.foodData))
        // const userId = req.user.id;
        // await database.listCollections({name:"food_items"}).find({});
        res.send([global.foodData, global.foodCategory])
    } catch (error) {
        console.error(error.message)
        res.send("Server Error")

    }
})

router.post('/orderData', fetch, async (req, res) => {
    const user = await User.findById(req.user.id).select("email location")
    if (!user) return res.status(401).json({ success: false, error: "User not found" })

    let data = Array.isArray(req.body.order_data) ? [...req.body.order_data] : []
    if (data.length === 0) return res.status(400).json({ success: false, error: "Cart is empty" })
    await data.splice(0,0,{
        Order_date:req.body.order_date,
        Payment_method:req.body.payment_method,
        Estimated_delivery:req.body.estimated_delivery,
        Delivery_address:req.body.delivery_address || user.location || "",
        Order_status:"Confirmed"
    })

    let eId = await Order.findOne({ 'email': user.email })
    if (eId===null) {
        try {
            await Order.create({
                email: user.email,
                order_data:[data]
            }).then(() => {
                res.json({ success: true })
            })
        } catch (error) {
            console.log(error.message)
            res.send("Server Error", error.message)

        }
    }

    else {
        try {
            await Order.findOneAndUpdate({email:user.email},
                { $push:{order_data: data} }).then(() => {
                    res.json({ success: true })
                })
        } catch (error) {
            console.log(error.message)
            res.send("Server Error", error.message)
        }
    }
})

router.post('/myOrderData', fetch, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("email")
        if (!user) return res.status(401).json({ orderData: null })
        let eId = await Order.findOne({ 'email': user.email })
        res.json({orderData:eId})
    } catch (error) {
        res.send("Error",error.message)
    }
    

});

router.post('/cancelOrder', fetch, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("email")
        if (!user) return res.status(401).json({ success: false, error: "User not found" })
        const orderDate = req.body.order_date
        if (!orderDate) return res.status(400).json({ success: false, error: "Order date is required" })

        const order = await Order.findOne({ email: user.email })
        if (!order) return res.status(404).json({ success: false, error: "Order not found" })

        let cancelled = false
        for (const orderBatch of order.order_data) {
            if (!Array.isArray(orderBatch)) continue
            const metadata = orderBatch.find((entry) => entry && entry.Order_date)
            if (metadata && metadata.Order_date === orderDate && metadata.Order_status !== "Cancelled") {
                metadata.Order_status = "Cancelled"
                cancelled = true
                break
            }
        }

        if (!cancelled) {
            return res.status(400).json({ success: false, error: "Order cannot be cancelled" })
        }
        order.markModified('order_data')
        await order.save()
        res.json({ success: true })
    } catch (error) {
        console.error(error.message)
        res.status(500).json({ success: false, error: "Could not cancel order" })
    }
});

module.exports = router