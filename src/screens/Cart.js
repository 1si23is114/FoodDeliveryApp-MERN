import React, { useState } from 'react'
import Delete from '@material-ui/icons/Delete'
import { useCart, useDispatchCart } from '../components/ContextReducer';
import { notify } from '../components/NotificationToast';
import { API_URL } from '../config/api'
export default function Cart() {
  let data = useCart();
  let dispatch = useDispatchCart();
  const [checkoutStep, setCheckoutStep] = useState('cart')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [upiId, setUpiId] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [orderConfirmation, setOrderConfirmation] = useState(null)
  const [deliveryAddress, setDeliveryAddress] = useState(localStorage.getItem("deliveryAddress") || "")

  React.useEffect(() => {
    if (deliveryAddress) return
    fetch(`${API_URL}/api/auth/getuser`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'auth-token': localStorage.getItem("token")
      }
    }).then((response) => response.ok ? response.json() : null)
      .then((user) => {
        if (user?.location) {
          setDeliveryAddress(user.location)
          localStorage.setItem("deliveryAddress", user.location)
        }
      })
      .catch(() => {})
  }, [deliveryAddress])
  if (data.length === 0 && !orderConfirmation) {
    return (
      <div>
        <div className='m-5 w-100 text-center fs-3'>The Cart is Empty!</div>
      </div>
    )
  }
  // const handleRemove = (index)=>{
  //   console.log(index)
  //   dispatch({type:"REMOVE",index:index})
  // }

  const validatePayment = () => {
    if (deliveryAddress.trim().length < 10) {
      notify("Enter a complete delivery address.", "remove")
      return false
    }
    if (paymentMethod === 'upi') {
      if (!/^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(upiId.trim())) {
        notify("Enter a valid UPI ID, for example name@bank.", "remove")
        return false
      }
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s/g, '')
      if (!/^\d{16}$/.test(digits) || !cardName.trim() || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry) || !/^\d{3}$/.test(cardCvv)) {
        notify("Enter valid card number, name, expiry and 3-digit CVV.", "remove")
        return false
      }
    }
    return true
  }

  const placeOrder = async () => {
    if (!validatePayment()) return
    setIsPlacingOrder(true)
    const estimatedDelivery = '35-45 minutes'
    let finalDeliveryAddress = deliveryAddress.trim()
    if (!finalDeliveryAddress) {
      try {
        const userResponse = await fetch(`${API_URL}/api/auth/getuser`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'auth-token': localStorage.getItem("token")
          }
        })
        if (userResponse.ok) {
          const user = await userResponse.json()
          finalDeliveryAddress = user.location || ""
        }
      } catch (error) {
        finalDeliveryAddress = ""
      }
    }
    const orderDetails = {
      order_data: data,
      order_date: new Date().toISOString(),
      payment_method: paymentMethod,
      estimated_delivery: estimatedDelivery,
      delivery_address: finalDeliveryAddress
    }
    let response = await fetch(`${API_URL}/api/auth/orderData`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'auth-token': localStorage.getItem("token")
      },
      body: JSON.stringify(orderDetails)
    });
    if (response.status === 200) {
      setOrderConfirmation({
        estimatedDelivery,
        paymentMethod,
        totalPrice
      })
      dispatch({ type: "DROP" })
      notify("Order placed successfully.", "success")
      setCheckoutStep('confirmation')
    } else {
      notify("Could not place the order. Please try again.", "remove")
    }
    setIsPlacingOrder(false)
  }

  const handleRemove = (index, itemName) => {
    dispatch({ type: "REMOVE", index })
    notify(`${itemName} removed from your cart.`, "remove")
  }

  let totalPrice = data.reduce((total, food) => total + food.price, 0)

  if (checkoutStep === 'confirmation' && orderConfirmation) {
    const paymentLabels = {
      cod: 'Cash on Delivery',
      upi: 'UPI',
      card: 'Credit / Debit Card'
    }
    return (
      <div className="checkout-confirmation">
        <div className="checkout-confirmation-icon">✓</div>
        <h2>Order placed successfully!</h2>
        <p>Your food is being prepared.</p>
        <div className="delivery-estimate">
          <span>Estimated delivery</span>
          <strong>{orderConfirmation.estimatedDelivery}</strong>
        </div>
        <div className="checkout-summary">
          <div><span>Payment</span><strong>{paymentLabels[orderConfirmation.paymentMethod]}</strong></div>
          <div><span>Total</span><strong>₹{orderConfirmation.totalPrice}/-</strong></div>
        </div>
        <div className="delivery-progress" aria-label="Order progress">
          <span className="active">Confirmed</span>
          <span>Preparing</span>
          <span>Out for delivery</span>
        </div>
      </div>
    )
  }

  return (
    <div>

      {console.log(data)}
      <div className='container m-auto mt-5 table-responsive  table-responsive-sm table-responsive-md' >
        <table className='table table-hover '>
          <thead className=' text-success fs-4'>
            <tr>
              <th scope='col' >#</th>
              <th scope='col' >Name</th>
              <th scope='col' >Quantity</th>
              <th scope='col' >Option</th>
              <th scope='col' >Amount</th>
              <th scope='col' ></th>
            </tr>
          </thead>
          <tbody>
            {data.map((food, index) => (
              <tr key={`${food.id}-${index}`}>
                <th scope='row' >{index + 1}</th>
                <td >{food.name}</td>
                <td>{food.qty}</td>
                <td>{food.size}</td>
                <td>{food.price}</td>
                <td>
                  <button
                    type="button"
                    className="btn p-1 cart-remove-button"
                    aria-label={`Remove ${food.name}`}
                    onClick={() => handleRemove(index, food.name)}
                  >
                    <Delete />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div><h1 className='fs-2'>Total Price: {totalPrice}/-</h1></div>
        {checkoutStep === 'cart' ? (
          <div>
            <button className='btn bg-success mt-5' onClick={() => setCheckoutStep('payment')}>
              Proceed to Checkout
            </button>
          </div>
        ) : (
          <div className="payment-checkout">
            <h2>Select payment method</h2>
            <div className="payment-fields delivery-address-field">
              <label htmlFor="delivery-address">Delivery address</label>
              <textarea
                id="delivery-address"
                value={deliveryAddress}
                onChange={(event) => {
                  setDeliveryAddress(event.target.value)
                  localStorage.setItem("deliveryAddress", event.target.value)
                }}
                placeholder="House / flat, street, landmark, city and PIN"
                required
              />
            </div>
            <div className="payment-options">
              <label className={paymentMethod === 'cod' ? 'selected' : ''}>
                <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                <span>Cash on Delivery</span>
              </label>
              <label className={paymentMethod === 'upi' ? 'selected' : ''}>
                <input type="radio" name="payment" value="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} />
                <span>UPI</span>
              </label>
              <label className={paymentMethod === 'card' ? 'selected' : ''}>
                <input type="radio" name="payment" value="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} />
                <span>Credit / Debit Card</span>
              </label>
            </div>
            {paymentMethod === 'upi' && (
              <div className="payment-fields">
                <label htmlFor="upi-id">UPI ID</label>
                <input id="upi-id" type="text" value={upiId} onChange={(event) => setUpiId(event.target.value)} placeholder="name@bank" />
              </div>
            )}
            {paymentMethod === 'card' && (
              <div className="payment-fields card-payment-fields">
                <label htmlFor="card-name">Name on card</label>
                <input id="card-name" type="text" value={cardName} onChange={(event) => setCardName(event.target.value)} placeholder="Full name" />
                <label htmlFor="card-number">Card number</label>
                <input id="card-number" inputMode="numeric" value={cardNumber} onChange={(event) => setCardNumber(event.target.value)} placeholder="1234 5678 9012 3456" />
                <div>
                  <div>
                    <label htmlFor="card-expiry">Expiry</label>
                    <input id="card-expiry" value={cardExpiry} onChange={(event) => setCardExpiry(event.target.value)} placeholder="MM/YY" />
                  </div>
                  <div>
                    <label htmlFor="card-cvv">CVV</label>
                    <input id="card-cvv" type="password" inputMode="numeric" value={cardCvv} onChange={(event) => setCardCvv(event.target.value)} placeholder="123" />
                  </div>
                </div>
              </div>
            )}
            <div className="payment-actions">
              <button type="button" className="btn btn-outline-light" onClick={() => setCheckoutStep('cart')}>Back</button>
              <button type="button" className="btn bg-success" onClick={placeOrder} disabled={isPlacingOrder}>
                {isPlacingOrder ? 'Placing Order...' : `Pay ₹${totalPrice} & Place Order`}
              </button>
            </div>
          </div>
        )}
      </div>



    </div>
  )
}
