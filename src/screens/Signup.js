import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar';
import { API_URL } from '../config/api'
export default function Signup() {
  const [credentials, setCredentials] = useState({ name: "", email: "", password: "", geolocation: "" })
  let [address, setAddress] = useState("");
  const [addressStatus, setAddressStatus] = useState("");
  const [isFetchingAddress, setIsFetchingAddress] = useState(false);
  let navigate = useNavigate()

  const handleClick = async (e) => {
    e.preventDefault();
    if (!navigator.geolocation) {
      setAddressStatus("Location access is not supported by this browser.");
      return;
    }
    setIsFetchingAddress(true);
    setAddressStatus("Fetching your address...");
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        });
      });
      const { latitude, longitude } = position.coords;
      let location = null;
      try {
        const browserResponse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`
        );
        if (browserResponse.ok) {
          const browserLocation = await browserResponse.json();
          location = browserLocation.display_name || null;
        }
      } catch (browserError) {
        console.error("Browser reverse geocoding:", browserError);
      }

      if (!location) {
        const response = await fetch(`${API_URL}/api/auth/getlocation`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ latlong: { lat: latitude, long: longitude } })
        });
        if (response.ok) {
          const backendLocation = await response.json();
          location = backendLocation.location || null;
        }
      }
      if (!location) {
        throw new Error("No address was returned");
      }
      setAddress(location);
      setCredentials(previous => ({ ...previous, geolocation: location }));
      setAddressStatus(`Address fetched: ${location}`);
    } catch (error) {
      const message = error && error.code === 1
        ? "Location permission was denied. Enter your address manually."
        : "Could not fetch your address. Enter it manually.";
      setAddressStatus(message);
    } finally {
      setIsFetchingAddress(false);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!credentials.geolocation.trim()) {
      setAddressStatus("Please enter an address or use current location.");
      return;
    }
    const response = await fetch(`${API_URL}/api/auth/createuser`, {
      // credentials: 'include',
      // Origin:"http://localhost:3000/login",
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: credentials.name, email: credentials.email, password: credentials.password, location: credentials.geolocation })

    });
    const json = await response.json()
    console.log(json);
    if (json.success) {
      //save the auth toke to local storage and redirect
      localStorage.setItem('token', json.authToken)
      navigate("/login")

    }
    else {
      alert("Enter Valid Credentials")
    }
  }

  const onChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value })
  }

  return (
    <div style={{ backgroundImage: 'url("https://images.pexels.com/photos/1565982/pexels-photo-1565982.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1")', backgroundSize: 'cover',height: '100vh' }}>
      <div>
      <Navbar />
      </div>

        <div className='container' >
          <form className='auth-form w-50 m-auto mt-5 border bg-dark border-success rounded' onSubmit={handleSubmit}>
            <div className="m-3">
              <label htmlFor="name" className="form-label">Name</label>
              <input id="name" type="text" className="form-control" name='name' value={credentials.name} onChange={onChange} aria-describedby="emailHelp" />
            </div>
            <div className="m-3">
              <label htmlFor="email" className="form-label">Email address</label>
              <input id="email" type="email" className="form-control" name='email' value={credentials.email} onChange={onChange} aria-describedby="emailHelp" />
            </div>
            <div className="m-3">
              <label htmlFor="address" className="form-label">Address</label>
              <fieldset>
                <input id="address" type="text" className="form-control" name='address' required placeholder='"Click below for fetching address"' value={address} onChange={(e) => {
                  setAddress(e.target.value)
                  setCredentials({ ...credentials, geolocation: e.target.value })
                  setAddressStatus(e.target.value.trim() ? "Using manually entered address." : "");
                }} aria-describedby="emailHelp" />
              </fieldset>
            </div>
            <div className="m-3">
              <button type="button" onClick={handleClick} name="geolocation" className=" btn btn-success" disabled={isFetchingAddress}>
                {isFetchingAddress ? "Fetching address..." : "Click for current Location"}
              </button>
              {addressStatus && <div className="form-text mt-2" role="status">{addressStatus}</div>}
            </div>
            <div className="m-3">
              <label htmlFor="password" className="form-label">Password</label>
              <input id="password" type="password" className="form-control" value={credentials.password} onChange={onChange} name='password' />
            </div>
            <button type="submit" className="m-3 btn btn-success">Submit</button>
            <Link to="/login" className="m-3 mx-1 btn btn-danger">Already a user</Link>
          </form>
        </div>
      </div>
  )
}