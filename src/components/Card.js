
import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatchCart, useCart } from './ContextReducer'
import { notify } from './NotificationToast'
// import { Dropdown, DropdownButton } from 'react-bootstrap';
export default function Card(props) {
  let data = useCart();

  let navigate = useNavigate()
  const [qty, setQty] = useState(1)
  const [size, setSize] = useState("")
  const [isFavorite, setIsFavorite] = useState(() => {
    const favorites = JSON.parse(localStorage.getItem('favoriteItems') || '[]')
    return favorites.includes(props.foodName)
  })
  const priceRef = useRef();
  // const [btnEnable, setBtnEnable] = useState(false);
  // let totval = 0
  // let price = Object.values(options).map((value) => {
  //   return parseInt(value, 10);
  // });
  let options = props.options;
  let priceOptions = Object.keys(options);
  let foodItem = props.item;
  const dispatch = useDispatchCart();
  const handleClick = () => {
    if (!localStorage.getItem("token")) {
      navigate("/login")
    }
  }
  const handleQty = (e) => {
    setQty(e.target.value);
  }
  const handleOptions = (e) => {
    setSize(e.target.value);
  }
  const toggleFavorite = () => {
    const favorites = JSON.parse(localStorage.getItem('favoriteItems') || '[]')
    const nextFavorites = isFavorite
      ? favorites.filter((name) => name !== props.foodName)
      : [...favorites, props.foodName]
    localStorage.setItem('favoriteItems', JSON.stringify(nextFavorites))
    setIsFavorite(!isFavorite)
    window.dispatchEvent(new CustomEvent('favorites-updated'))
    notify(isFavorite ? `${props.foodName} removed from favorites.` : `${props.foodName} saved to favorites.`, "success")
  }
  const handleAddToCart = async () => {
    if (!localStorage.getItem("token")) {
      navigate("/login")
      notify("Please log in before adding items to your cart.", "remove")
      return
    }
    let food = []
    for (const item of data) {
      if (item.id === foodItem._id) {
        food = item;

        break;
      }
    }
    console.log(food)
    console.log(new Date())
    if (food !== []) {
      if (food.size === size) {
        await dispatch({ type: "UPDATE", id: foodItem._id, price: finalPrice, qty: qty })
        notify(`${foodItem.name} quantity updated in your cart.`, "success")
        return
      }
      else if (food.size !== size) {
        await dispatch({ type: "ADD", id: foodItem._id, name: foodItem.name, price: finalPrice, qty: qty, size: size,img: props.ImgSrc })
        notify(`${foodItem.name} added to your cart.`, "success")
        console.log("Size different so simply ADD one more to the list")
        return
      }
      return
    }

    await dispatch({ type: "ADD", id: foodItem._id, name: foodItem.name, price: finalPrice, qty: qty, size: size, img: props.ImgSrc })
    notify(`${foodItem.name} added to your cart.`, "success")


    // setBtnEnable(true)

  }

  useEffect(() => {
    setSize(priceRef.current.value)
  }, [])

  // useEffect(()=>{
  // checkBtn();
  //   },[data])

  let finalPrice = qty * parseInt(options[size]);   //This is where Price is changing
  // totval += finalPrice;
  // console.log(totval)
  return (
    <div>

      <div className="card food-card mt-3">
        <button
          type="button"
          className={`favorite-button ${isFavorite ? 'favorite-active' : ''}`}
          aria-label={isFavorite ? `Remove ${props.foodName} from favorites` : `Add ${props.foodName} to favorites`}
          onClick={toggleFavorite}
        >
          {isFavorite ? '♥' : '♡'}
        </button>
        <img
          src={props.ImgSrc}
          className="card-img-top food-card-image"
          alt={props.foodName}
          onError={(event) => {
            event.currentTarget.onerror = null
            event.currentTarget.src = `https://placehold.co/600x400/f3f4f6/243b53?text=${encodeURIComponent(props.foodName)}`
          }}
        />
        <div className="card-body">
          <h5 className="card-title">{props.foodName}</h5>
          {/* <p className="card-text">This is some random text. This is description.</p> */}
          <div className='container w-100 p-0' style={{ height: "38px" }}>
            <select className="m-2 h-100 w-20 bg-success text-black rounded" style={{ select: "#FF0000" }} onClick={handleClick} onChange={handleQty}>
              {Array.from(Array(6), (e, i) => {
                return (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>)
              })}
            </select>
            <select className="m-2 h-100 w-20 bg-success text-black rounded" style={{ select: "#FF0000" }} ref={priceRef} onClick={handleClick} onChange={handleOptions}>
              {priceOptions.map((i) => {
                return <option key={i} value={i}>{i}</option>
              })}
            </select>
            <div className=' d-inline ms-2 h-100 w-20 fs-5 price' >
              ₹{finalPrice}/-
            </div>
          </div>
          <hr></hr>
          <button className="btn btn-success justify-center ms-2 add-to-cart-button" onClick={handleAddToCart}>Add to Cart</button>
          {/* <button className={`btn btn-danger justify-center ms-2 ${btnEnable ? "" : "disabled"}`} onClick={handleRemoveCart}>Remove</button> */}
        </div>
      </div>
    </div>
  )
}
//