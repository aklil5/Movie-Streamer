import React, { useEffect, useRef, useState } from 'react'
import './Row.css'
import axios from '../../../utils/axios'

const IMG_BASE = 'https://image.tmdb.org/t/p/w342'

// Props:
//   title, subtitle  - heading of the row (both optional)
//   fetchUrl         - the TMDB url for a normal row
//   tabs             - for the first row: [{ label, fetchUrl }, ...] shows Movies / TV Shows / ...
const Row = ({ title, subtitle, fetchUrl, tabs }) => {
  const [movies, setMovies] = useState([])
  const [activeTab, setActiveTab] = useState(0)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const scroller = useRef(null)

  const url = tabs ? tabs[activeTab].fetchUrl : fetchUrl

  // get the movies (again whenever the tab changes)
  useEffect(() => {
    let cancelled = false
    async function fetchData() {
      try {
        const request = await axios.get(url)
        if (cancelled) return
        // portrait posters only, so skip anything without one
        setMovies((request.data.results || []).filter((m) => m.poster_path))
        scroller.current?.scrollTo({ left: 0 })
      } catch (error) {
        console.log('error', error)
      }
    }
    fetchData()
    return () => {
      cancelled = true
    }
  }, [url])

  // show or hide the side arrows
  function updateArrows() {
    const el = scroller.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 0)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }

  useEffect(() => {
    updateArrows()
  }, [movies])

  function scrollRow(direction) {
    const el = scroller.current
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <div className='row'>
      {title && (
        <h2 className='row_title'>
          {title} <span className='row_chevron'>›</span>
        </h2>
      )}
      {subtitle && <p className='row_subtitle'>{subtitle}</p>}

      {tabs && (
        <div className='row_tabs'>
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              className={i === activeTab ? 'row_tab active' : 'row_tab'}
              onClick={() => setActiveTab(i)}
            >
              <span className='material-symbols-outlined'>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div className='row_wrapper'>
        <div className='row_posters' ref={scroller} onScroll={updateArrows}>
          {movies.map((movie) => {
            const name = movie.title || movie.name || movie.original_name
            const year = (movie.release_date || movie.first_air_date || '').slice(0, 4)
            const type = movie.media_type || (movie.title ? 'movie' : 'tv')

            return (
              <a
                className='row_card'
                key={movie.id}
                href={`/title/${type}/${movie.id}`}
                target='_blank'
                rel='noopener noreferrer'
              >
                <img
                  className='row_poster'
                  src={`${IMG_BASE}${movie.poster_path}`}
                  alt={name}
                  loading='lazy'
                />
                <h3 className='row_name'>{name}</h3>
                <div className='row_chips'>
                  {movie.vote_average > 0 && (
                    <span className='row_chip'>
                      <b className='row_star'>★</b> {movie.vote_average.toFixed(1)}
                    </span>
                  )}
                  {year && <span className='row_chip'>{year}</span>}
                </div>
              </a>
            )
          })}
        </div>

        {canScrollLeft && (
          <button className='row_arrow left' onClick={() => scrollRow(-1)}>‹</button>
        )}
        {canScrollRight && (
          <button className='row_arrow right' onClick={() => scrollRow(1)}>›</button>
        )}
      </div>

    </div>
  )
}

export default Row