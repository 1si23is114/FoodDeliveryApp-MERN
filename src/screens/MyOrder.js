import React, { useEffect, useState } from 'react'
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { useDispatchCart } from '../components/ContextReducer';
import { notify } from '../components/NotificationToast';
import { API_URL } from '../config/api'

export default function MyOrder() {

    const [orderData, setorderData] = useState({})
    const dispatch = useDispatchCart()
    const formatOrderDate = (value) => {
        const date = new Date(value)
        return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
    }

    const fetchMyOrder = async () => {
        console.log(localStorage.getItem('userEmail'))
        await fetch(`${API_URL}/api/auth/myOrderData`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'auth-token': localStorage.getItem('token')
            }
        }).then(async (res) => {
            let response = await res.json()
            await setorderData(response)
        })



        // await res.map((data)=>{
        //    console.log(data)
        // })


    }

    useEffect(() => {
        fetchMyOrder()
    }, [])

    const cancelOrder = async (orderDate) => {
        const response = await fetch(`${API_URL}/api/auth/cancelOrder`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'auth-token': localStorage.getItem('token')
            },
            body: JSON.stringify({ order_date: orderDate })
        })
        const result = await response.json()
        if (result.success) {
            notify("Order cancelled successfully.", "remove")
            fetchMyOrder()
        } else {
            notify(result.error || "Order cannot be cancelled.", "remove")
        }
    }

    const reorder = (orderItems) => {
        orderItems.forEach((item) => {
            if (!item || item.Order_date) return
            dispatch({
                type: "ADD",
                id: item.id,
                name: item.name,
                qty: item.qty,
                size: item.size,
                price: item.price,
                img: item.img
            })
        })
        notify("Items added back to your cart.", "success")
    }

    return (
        <div>
            <div>
                <Navbar />
            </div>

            <div className='container'>
                <div className='row'>

                    {orderData !== {} ? Array(orderData).map(data => {
                        return (
                            data.orderData ?
                                data.orderData.order_data.slice(0).reverse().map((item) => {
                                    return (
                                        item.map((arrayData, index) => {
                                            return (
                                                <div key={arrayData.id || `${arrayData.Order_date}-${index}`} >
                                                    {arrayData.Order_date ? <div className='m-auto mt-5'>
                                                        {data = formatOrderDate(arrayData.Order_date)}
                                                        <div className='order-status-banner'>
                                                            <strong>Order confirmed</strong>
                                                            {arrayData.Payment_method && <span>Payment: {arrayData.Payment_method === 'cod' ? 'Cash on Delivery' : arrayData.Payment_method === 'upi' ? 'UPI' : 'Credit / Debit Card'}</span>}
                                                            {arrayData.Estimated_delivery && <span>Estimated delivery: {arrayData.Estimated_delivery}</span>}
                                                            {arrayData.Order_status && <span>Status: {arrayData.Order_status}</span>}
                                                            {arrayData.Delivery_address && <span>Deliver to: {arrayData.Delivery_address}</span>}
                                                        </div>
                                                        {arrayData.Order_status !== "Cancelled" && (
                                                            <button type="button" className="btn btn-outline-danger me-2 mt-2" onClick={() => cancelOrder(arrayData.Order_date)}>
                                                                Cancel order
                                                            </button>
                                                        )}
                                                        <button type="button" className="btn btn-success mt-2" onClick={() => reorder(item)}>
                                                            Reorder
                                                        </button>
                                                        <hr />
                                                    </div> :

                                                        <div className='col-12 col-md-6 col-lg-3' >
                                                            <div className="card mt-3" style={{ width: "16rem", maxHeight: "360px" }}>
                                                                <img src={arrayData.img} className="card-img-top" alt={arrayData.name} style={{ height: "120px", objectFit: "cover" }} />
                                                                <div className="card-body">
                                                                    <h5 className="card-title">{arrayData.name}</h5>
                                                                    <div className='container w-100 p-0' style={{ height: "38px" }}>
                                                                        <span className='m-1'>{arrayData.qty}</span>
                                                                        <span className='m-1'>{arrayData.size}</span>
                                                                        <span className='m-1'>{data}</span>
                                                                        <div className=' d-inline ms-2 h-100 w-20 fs-5' >
                                                                            ₹{arrayData.price}/-
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                        </div>



                                                    }

                                                </div>
                                            )
                                        })

                                    )
                                }) : ""
                        )
                    }) : ""}
                </div>


            </div>

            <Footer />
        </div>
    )
}
// {"orderData":{"_id":"63024fd2be92d0469bd9e31a","email":"mohanDas@gmail.com","order_data":[[[{"id":"62ff20fbaed6a15f800125e9","name":"Chicken Fried Rice","qty":"4","size":"half","price":520},{"id":"62ff20fbaed6a15f800125ea","name":"Veg Fried Rice","qty":"4","size":"half","price":440}],"2022-08-21T15:31:30.239Z"],[[{"id":"62ff20fbaed6a15f800125f4","name":"Mix Veg Pizza","qty":"4","size":"medium","price":800},{"id":"62ff20fbaed6a15f800125f3","name":"Chicken Doub;e Cheeze Pizza","qty":"4","size":"regular","price":480}],"2022-08-21T15:32:38.861Z"]],"__v":0}}