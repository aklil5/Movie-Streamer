import React from 'react'
import Row from '../Row/Row'
import requests from '../../../utils/requests'

// The new urls below need your TMDB api key. It is read from a url you already have in
// utils/requests. (If you prefer, move these lines into utils/requests.js instead.)
const API_KEY = new URLSearchParams(requests.fetchTrending.split('?')[1]).get('api_key')

const discover = (type, filters = '') =>
  `/discover/${type}?api_key=${API_KEY}&language=en-US&sort_by=popularity.desc&${filters}`

// first row: the tabs (icon = name from fonts.google.com/icons)
const browseTabs = [
  { label: 'All', icon: 'grid_view', fetchUrl: `/trending/all/week?api_key=${API_KEY}&language=en-US` },
  { label: 'Movie', icon: 'movie', fetchUrl: discover('movie') },
  { label: 'TV Show', icon: 'tv', fetchUrl: discover('tv') },
  // Japanese animated series
  { label: 'Anime', icon: 'animation', fetchUrl: discover('tv', 'with_genres=16&with_original_language=ja') },
  // all Korean, Chinese, Japanese and Thai series. %7C means "or"
  { label: 'Asian', icon: 'public', fetchUrl: discover('tv', 'with_origin_country=KR%7CCN%7CJP%7CTH') },
]

function RowList() {
  return (
    <div className='rowList'>
      <Row title='Explore' tabs={browseTabs} />

      <Row
        title='Trending Now'
        subtitle='What everyone is watching this week'
        fetchUrl={requests.fetchTrending}
      />
      <Row
        title='New Releases'
        subtitle='Now playing in cinemas'
        fetchUrl={`/movie/now_playing?api_key=${API_KEY}&language=en-US`}
      />
      <Row title='Top Rated' fetchUrl={requests.fetchTopRatedMovies} />
      <Row title='Netflix Originals' fetchUrl={requests.fetchNetflixOriginals} />
      <Row title='Action Movies' fetchUrl={requests.fetchActionMovies} />
      <Row title='Comedy Movies' fetchUrl={requests.fetchComedyMovies} />
      <Row title='Sci-Fi and Fantasy' fetchUrl={discover('movie', 'with_genres=878%7C14')} />
      <Row title='Horror Movies' fetchUrl={requests.fetchHorrorMovies} />
      <Row title='Romance Movies' fetchUrl={requests.fetchRomanceMovies} />
      <Row title='Documentaries' fetchUrl={requests.fetchDocumentaries} />
      <Row
        title='K-Drama'
        subtitle='Popular Korean series'
        fetchUrl={discover('tv', 'with_origin_country=KR&without_genres=16')}
      />
      <Row
        title='Animation'
        subtitle='Animated movies for all ages'
        fetchUrl={discover('movie', 'with_genres=16')}
      />
    </div>
  )
}

export default RowList