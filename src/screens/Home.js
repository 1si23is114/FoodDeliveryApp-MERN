import React, { useEffect, useState } from 'react'
import Card from '../components/Card'
// import Carousel from '../components/Carousel'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import { API_URL } from '../config/api'
export default function Home() {
  const [foodCat, setFoodCat] = useState([])
  const [foodItems, setFoodItems] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [, setFavoritesVersion] = useState(0)
  const loadFoodItems = async () => {
    let response = await fetch(`${API_URL}/api/auth/foodData`, {
      // credentials: 'include',
      // Origin:"http://localhost:3000/login",
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }

    });
    response = await response.json()
    // console.log(response[1][0].CategoryName)
    setFoodItems(response[0])
    setFoodCat(response[1])
  }

  useEffect(() => {
    loadFoodItems()
  }, [])

  useEffect(() => {
    const handleFavoritesUpdated = () => setFavoritesVersion((version) => version + 1)
    window.addEventListener('favorites-updated', handleFavoritesUpdated)
    return () => window.removeEventListener('favorites-updated', handleFavoritesUpdated)
  }, [])

  const vegetarianNames = [
    'Vegetable', 'Paneer', 'Dal', 'Rajma', 'Dosa', 'Idli', 'Medu',
    'Uttapam', 'Samosa', 'Pav Bhaji', 'Pani Puri', 'Aloo', 'Vada',
    'Naan', 'Roti', 'Raita', 'Gulab', 'Kulfi', 'Chaas', 'Lassi'
  ]
  const favoriteNames = JSON.parse(localStorage.getItem('favoriteItems') || '[]')
  const visibleItems = foodItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchesFavorites = filter !== 'favorites' || favoriteNames.includes(item.name)
    const matchesVeg = filter !== 'veg' || vegetarianNames.some((name) => item.name.includes(name))
    return matchesSearch && matchesFavorites && matchesVeg
  })

  return (
    <div >
      <div>
        <Navbar />
      </div>
      <div>
        <div id="carouselExampleFade" className="carousel slide carousel-fade " data-bs-ride="carousel">

          <div className="carousel-inner " id='carousel'>
            <div className=" carousel-caption  " style={{ zIndex: "9" }}>
              <div className=" d-flex justify-content-center">  {/* justify-content-center, copy this <form> from navbar for search box */}
                <input className="form-control me-2 w-75 bg-white text-dark" type="search" placeholder="Search in here..." aria-label="Search" value={search} onChange={(e) => { setSearch(e.target.value) }} />
                <button className="btn text-white bg-danger" onClick={() => { setSearch('') }}>X</button>
              </div>
            </div>
            <div className="carousel-item active" >
              <img src="https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1400&q=80" className="d-block w-100  " style={{ filter: "brightness(30%)", height: "500px", objectFit: "cover" }} alt="Indian biryani" />
            </div>
            <div className="carousel-item">
              <img src="https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=1400&q=80" className="d-block w-100 " style={{ filter: "brightness(30%)", height: "500px", objectFit: "cover" }} alt="Indian curry" />
            </div>
            <div className="carousel-item">
              <img src="https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1400&q=80" className="d-block w-100 " style={{ filter: "brightness(30%)", height: "500px", objectFit: "cover" }} alt="Indian snack platter" />
            </div>
          </div>
          <button className="carousel-control-prev" type="button" data-bs-target="#carouselExampleFade" data-bs-slide="prev">
            <span className="carousel-control-prev-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Previous</span>
          </button>
          <button className="carousel-control-next" type="button" data-bs-target="#carouselExampleFade" data-bs-slide="next">
            <span className="carousel-control-next-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Next</span>
          </button>
        </div>
      </div>
      <div className='container'> {/* boootstrap is mobile first */}
        <div className="catalog-filters" aria-label="Catalog filters">
          <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
          <button type="button" className={filter === 'veg' ? 'active' : ''} onClick={() => setFilter('veg')}>Vegetarian</button>
          <button type="button" className={filter === 'favorites' ? 'active' : ''} onClick={() => setFilter('favorites')}>Favorites</button>
        </div>
        {visibleItems.length === 0 && (
          <div className="no-results-message">No matching items found. Try another search or filter.</div>
        )}
        {
          foodCat !== []
            ? foodCat.map((data) => {
              return (
                // justify-content-center
                <div key={data._id || data.CategoryName} className='row mb-3'>
                  <div className='fs-3 m-3 category-heading'>
                    {data.CategoryName}
                  </div>
                  <hr id="hr-success" style={{ height: "4px", backgroundImage: "-webkit-linear-gradient(left,rgb(0, 255, 137),rgb(0, 0, 0))" }} />
                  {visibleItems !== [] ? visibleItems.filter(
                    (items) => (items.CategoryName === data.CategoryName) && (items.name.toLowerCase().includes(search.toLowerCase())))
                    .map(filterItems => {
                      return (
                        <div key={filterItems._id} className='col-12 col-md-6 col-lg-3'>
                          <Card foodName={filterItems.name} item={filterItems} options={filterItems.options[0]} ImgSrc={filterItems.img} ></Card>
                        </div>
                      )
                    }) : <div> No Such Data </div>}
                </div>
              )
            })
            : ""}
      </div>
      <Footer />
    </div>









  )
}
