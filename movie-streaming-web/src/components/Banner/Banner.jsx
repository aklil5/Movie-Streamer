import React, { useState, useEffect } from 'react'
import './Banner.css'
import axios from '../../utils/axios'
import requests from '../../utils/requests'

// w780 loads about twice as fast as w1280. Use w1280 if you want it sharper.
const IMG_BASE = 'https://image.tmdb.org/t/p/w780'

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

  // the banner only moves when an arrow or a dot is clicked
  function goTo(i) {
    setIndex((i + movies.length) % movies.length)
  }

  if (movies.length === 0) return <div className='banner' />

  return (
    <div className='banner'>
      <div className='banner_track' style={{ transform: `translateX(-${index * 100}%)` }}>
        {movies.map((movie, i) => {
          // only load the pictures that are showing or next to the showing one (much faster)
          const near = [index, (index + 1) % movies.length, (index - 1 + movies.length) % movies.length].includes(i)
          const year = (movie.release_date || movie.first_air_date || '').slice(0, 4)
          const genres = (movie.genre_ids || []).map((id) => GENRES[id]).filter(Boolean).slice(0, 2)
          const type = movie.media_type || (movie.title ? 'movie' : 'tv')

          return (
            <div className='banner_slide' key={movie.id}>
              <div
                className='banner_image'
                style={near ? { backgroundImage: `url('${IMG_BASE}${movie.backdrop_path}')` } : undefined}
              />

              <div className='banner_contents'>
                <h1 className='banner_title'>{movie.title || movie.name || movie.original_name}</h1>

                <p className='banner_info'>
                  <span>{year}</span>
                  <span>{type === 'movie' ? 'Film' : 'Series'}</span>
                  <span>
                    <b className='banner_star'>★</b> {movie.vote_average?.toFixed(1)}
                  </span>
                  {genres.map((genre) => (
                    <span key={genre}>{genre}</span>
                  ))}
                </p>

                <p className='banner_description'>{truncate(movie.overview, 150)}</p>

                <div className='banner_buttons'>
                  {/* Play opens the title page (with the trailer) in a new tab */}
                  <a
                    className='banner_button play'
                    href={`/title/${type}/${movie.id}`}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    <span className='material-symbols-outlined'>play_arrow</span>
                    Play
                  </a>
                  <button className='banner_button download'>
                    <span className='material-symbols-outlined'>download</span>
                    Download
                  </button>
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