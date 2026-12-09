import React, { useState, useEffect } from 'react'
import './Banner.css'
import axios from '../../utils/axios'
import requests from '../../utils/requests'

const GENRES = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 27: 'Horror',
  9648: 'Mystery', 10749: 'Romance', 878: 'Science Fiction', 53: 'Thriller',
  10759: 'Action & Adventure', 10765: 'Sci-Fi & Fantasy',
}

function truncate(str, n) {
  return str?.length > n ? str.slice(0, n - 1) + '...' : str
}

const Banner = () => {
  const [movies, setMovies] = useState([])
  const [index, setIndex] = useState(0)

  // get the movies
  useEffect(() => {
    (async () => {
      try {
        const request = await axios.get(requests.fetchNetflixOriginals)
        setMovies(request.data.results.filter((m) => m.backdrop_path).slice(0, 10))
      } catch (error) {
        console.log('error', error)
      }
    })()
  }, [])

  // go to the next movie every 8 seconds
  useEffect(() => {
    if (movies.length === 0) return
    const timer = setTimeout(() => setIndex((index + 1) % movies.length), 8000)
    return () => clearTimeout(timer)
  }, [index, movies])

  function goTo(i) {
    setIndex((i + movies.length) % movies.length)
  }

  if (movies.length === 0) return <div className='banner' />

  return (
    <div className='banner'>
      <div className='banner_track' style={{ transform: `translateX(-${index * 100}%)` }}>
        {movies.map((movie) => {
          const year = (movie.release_date || movie.first_air_date || '').slice(0, 4)
          const genres = (movie.genre_ids || []).map((id) => GENRES[id]).filter(Boolean).slice(0, 2)

          return (
            <div className='banner_slide' key={movie.id}>
              <div
                className='banner_image'
                style={{ backgroundImage: `url('https://image.tmdb.org/t/p/w1280${movie.backdrop_path}')` }}
              />

              <div className='banner_contents'>
                <h1 className='banner_title'>{movie.title || movie.name || movie.original_name}</h1>

                <p className='banner_info'>
                  <span>{year}</span>
                  <span>{movie.title ? 'Film' : 'Series'}</span>
                  <span>
                    <b className='banner_star'>★</b> {movie.vote_average?.toFixed(1)}
                  </span>
                  {genres.map((genre) => (
                    <span key={genre}>{genre}</span>
                  ))}
                </p>

                <p className='banner_description'>{truncate(movie.overview, 150)}</p>

                <div className='banner_buttons'>
                  <button className='banner_button play'>▶ Play</button>
                  <button className='banner_button download'>⬇ Download</button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <button className='banner_arrow left' onClick={() => goTo(index - 1)}>‹</button>
      <button className='banner_arrow right' onClick={() => goTo(index + 1)}>›</button>

      <div className='banner_dots'>
        {movies.map((movie, i) => (
          <button
            key={movie.id}
            className={i === index ? 'banner_dot active' : 'banner_dot'}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  )
}

export default Banner