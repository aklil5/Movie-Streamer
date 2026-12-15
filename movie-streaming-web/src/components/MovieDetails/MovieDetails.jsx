import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import './MovieDetails.css'
import axios from '../../utils/axios'

const IMG = 'https://image.tmdb.org/t/p'
const API_KEY = import.meta.env.VITE_API_KEY // from your .env file

// ---------- small helpers ----------
function formatRuntime(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h}h ${m}m` : `${m}m`
}

function formatDate(date) {
  if (!date) return ''
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function formatMoney(amount) {
  if (!amount) return ''
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}

// "ja" -> "Japanese", "KR" -> "South Korea"
function displayName(code, type) {
  if (!code) return ''
  try {
    return new Intl.DisplayNames(['en'], { type }).of(code)
  } catch {
    return code
  }
}

// names of the crew who have one of these jobs (no repeats)
function crewNames(crew, jobs, max = 4) {
  return [...new Set(crew.filter((p) => jobs.includes(p.job)).map((p) => p.name))].slice(0, max)
}

// age rating such as PG-13 or TV-MA (US first, then any country)
function getCertification(item, type) {
  if (type === 'movie') {
    const countries = [...(item.release_dates?.results || [])].sort(
      (a, b) => (b.iso_3166_1 === 'US') - (a.iso_3166_1 === 'US')
    )
    for (const country of countries) {
      const cert = country.release_dates?.find((d) => d.certification)?.certification
      if (cert) return cert
    }
    return ''
  }
  const ratings = item.content_ratings?.results || []
  return (ratings.find((r) => r.iso_3166_1 === 'US' && r.rating) || ratings.find((r) => r.rating))?.rating || ''
}

// ---------- small pieces ----------
// photo, name and role (used for the directors and the actors)
const Person = ({ person, role }) => (
  <div className='md_person'>
    {person.profile_path ? (
      <img src={`${IMG}/w342${person.profile_path}`} alt={person.name} loading='lazy' />
    ) : (
      <div className='md_person_empty'>{person.name?.[0]}</div>
    )}
    <h3>{person.name}</h3>
    <p>{role}</p>
  </div>
)

const Section = ({ title, children }) => (
  <section className='md_section'>
    <h2 className='md_heading'>{title}</h2>
    {children}
  </section>
)

// ---------- the page ----------
const MovieDetails = () => {
  const { type, id } = useParams() // from the address: /title/:type/:id
  const key = `${type}/${id}`
  const [result, setResult] = useState({ key: '', item: null, failed: false })
  const [showAllCast, setShowAllCast] = useState(false)

  const validType = type === 'movie' || type === 'tv'

  useEffect(() => {
    if (!validType) return
    let cancelled = false
    window.scrollTo(0, 0)

    // ONE request gets everything: details, cast and crew, trailers, age rating,
    // tags, links and similar titles
    const extra =
      type === 'movie'
        ? 'credits,videos,similar,release_dates,keywords,external_ids'
        : 'credits,videos,similar,content_ratings,keywords,external_ids'

    axios
      .get(`/${type}/${id}`, {
        params: { api_key: API_KEY, language: 'en-US', append_to_response: extra },
      })
      .then((res) => {
        if (!cancelled) setResult({ key, item: res.data, failed: false })
      })
      .catch((err) => {
        console.log('error', err)
        if (!cancelled) setResult({ key, item: null, failed: true })
      })

    return () => {
      cancelled = true
    }
  }, [key, type, id, validType])

  const loaded = result.key === key
  const item = loaded ? result.item : null

  useEffect(() => {
    if (item) document.title = item.title || item.name
  }, [item])

  if (!validType || (loaded && result.failed)) {
    return (
      <div className='md md_message'>
        <p>Sorry, this title could not be loaded.</p>
        <a href='/'>Back to home</a>
      </div>
    )
  }
  if (!item) return <div className='md md_message'>Loading...</div>

  // ---------- work out what to show ----------
  const isMovie = type === 'movie'
  const title = item.title || item.name
  const originalTitle = item.original_title || item.original_name
  const year = (item.release_date || item.first_air_date || '').slice(0, 4)
  const certification = getCertification(item, type)
  const length = isMovie
    ? item.runtime
      ? formatRuntime(item.runtime)
      : ''
    : item.number_of_seasons
    ? `${item.number_of_seasons} season${item.number_of_seasons > 1 ? 's' : ''}`
    : ''
  const genres = (item.genres || []).map((g) => g.name).join(', ')

  // the YouTube trailer (an official trailer first)
  const videos = (item.videos?.results || []).filter((v) => v.site === 'YouTube')
  const trailer =
    videos.find((v) => v.type === 'Trailer' && v.official) ||
    videos.find((v) => v.type === 'Trailer') ||
    videos[0]

  // people
  const crew = item.credits?.crew || []
  const directors = isMovie ? crew.filter((p) => p.job === 'Director') : item.created_by || []
  const writers = crewNames(crew, ['Writer', 'Screenplay', 'Story', 'Novel'])
  const producers = crewNames(crew, ['Producer'])
  const allCast = item.credits?.cast || []
  const actors = showAllCast ? allCast.slice(0, 40) : allCast.slice(0, 12)

  // the facts in the side box
  const countries = (item.production_countries || []).map((c) => c.name).join(', ') ||
    (item.origin_country || []).map((c) => displayName(c, 'region')).join(', ')
  const facts = [
    ['Original title', originalTitle && originalTitle !== title ? originalTitle : ''],
    ['Status', item.status],
    [isMovie ? 'Release date' : 'First aired', formatDate(item.release_date || item.first_air_date)],
    ['Last aired', isMovie ? '' : formatDate(item.last_air_date)],
    ['Seasons', isMovie ? '' : item.number_of_seasons],
    ['Episodes', isMovie ? '' : item.number_of_episodes],
    ['Original language', displayName(item.original_language, 'language')],
    ['Country', countries],
    ['Networks', (item.networks || []).map((n) => n.name).join(', ')],
    ['Budget', formatMoney(item.budget)],
    ['Revenue', formatMoney(item.revenue)],
    ['Writers', writers.join(', ')],
    ['Producers', producers.join(', ')],
  ].filter(([, value]) => value)

  const studios = item.production_companies || []
  const tags = (isMovie ? item.keywords?.keywords : item.keywords?.results) || []
  const seasons = (item.seasons || []).filter((s) => s.season_number > 0)
  const similar = (item.similar?.results || []).filter((m) => m.poster_path).slice(0, 10)

  // links
  const imdbId = item.imdb_id || item.external_ids?.imdb_id
  const links = [
    item.homepage && { label: 'Official website', href: item.homepage },
    imdbId && { label: 'IMDb', href: `https://www.imdb.com/title/${imdbId}` },
    { label: 'TMDB', href: `https://www.themoviedb.org/${type}/${id}` },
  ].filter(Boolean)

  return (
    <div className='md'>
      {/* ---------- banner: title and description ---------- */}
      <header className='md_banner'>
        {item.backdrop_path && (
          <div className='md_banner_image' style={{ backgroundImage: `url('${IMG}/w1280${item.backdrop_path}')` }} />
        )}
        <div className='md_banner_contents'>
          <h1 className='md_title'>{title}</h1>
          {item.tagline && <p className='md_tagline'>{item.tagline}</p>}
          <p className='md_overview'>{item.overview}</p>
          <p className='md_info'>
            <span className='md_tag'>{isMovie ? 'Movie' : 'TV Show'}</span>
            {certification && <span>{certification}</span>}
            {item.vote_average > 0 && (
              <span>
                <b className='md_star'>★</b> {item.vote_average.toFixed(1)}
              </span>
            )}
            {year && <span>{year}</span>}
            {length && <span>{length}</span>}
            {genres && <span>{genres}</span>}
          </p>
        </div>
      </header>

      <main className='md_main'>
        {/* ---------- trailer ---------- */}
        <Section title='Trailer'>
          {trailer ? (
            <div className='md_trailer'>
              <iframe
                src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1&rel=0`}
                title={`${title} trailer`}
                allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
                allowFullScreen
              />
            </div>
          ) : (
            <p className='md_empty'>
              No trailer is available for this title.{' '}
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} ${year} trailer`)}`}
                target='_blank'
                rel='noopener noreferrer'
              >
                Search on YouTube
              </a>
            </p>
          )}
        </Section>

        <div className='md_layout'>
          {/* ---------- left column: people and seasons ---------- */}
          <div>
            {directors.length > 0 && (
              <Section title={isMovie ? 'Director' : 'Creator'}>
                <div className='md_people'>
                  {directors.map((person) => (
                    <Person key={person.id} person={person} role={isMovie ? 'Director' : 'Creator'} />
                  ))}
                </div>
              </Section>
            )}

            {actors.length > 0 && (
              <Section title='Actors'>
                <div className='md_people'>
                  {actors.map((person) => (
                    <Person key={person.credit_id || person.id} person={person} role={person.character || 'Actor'} />
                  ))}
                </div>
                {allCast.length > 12 && (
                  <button className='md_more' onClick={() => setShowAllCast(!showAllCast)}>
                    {showAllCast ? 'Show fewer' : 'Show more actors'}
                  </button>
                )}
              </Section>
            )}

            {!isMovie && seasons.length > 0 && (
              <Section title='Seasons'>
                <div className='md_seasons'>
                  {seasons.map((season) => (
                    <div className='md_season' key={season.id}>
                      {season.poster_path ? (
                        <img src={`${IMG}/w185${season.poster_path}`} alt={season.name} loading='lazy' />
                      ) : (
                        <div className='md_season_empty' />
                      )}
                      <h3>{season.name}</h3>
                      <p>
                        {season.episode_count} episodes
                        {season.air_date ? ` · ${season.air_date.slice(0, 4)}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </div>

          {/* ---------- right column: details, studios and links ---------- */}
          <aside>
            {facts.length > 0 && (
              <Section title='Details'>
                <dl className='md_facts'>
                  {facts.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </Section>
            )}

            {studios.length > 0 && (
              <Section title='Studios'>
                <ul className='md_studios'>
                  {studios.map((studio) => (
                    <li key={studio.id}>
                      {studio.logo_path ? (
                        <span className='md_studio_logo'>
                          <img src={`${IMG}/w92${studio.logo_path}`} alt='' loading='lazy' />
                        </span>
                      ) : (
                        <span className='md_studio_logo'>{studio.name?.[0]}</span>
                      )}
                      {studio.name}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <Section title='Links'>
              <div className='md_links'>
                {links.map((link) => (
                  <a key={link.label} href={link.href} target='_blank' rel='noopener noreferrer'>
                    {link.label}
                  </a>
                ))}
              </div>
            </Section>
          </aside>
        </div>

        {/* ---------- tags ---------- */}
        {tags.length > 0 && (
          <Section title='Tags'>
            <div className='md_tags'>
              {tags.slice(0, 14).map((tag) => (
                <span key={tag.id}>{tag.name}</span>
              ))}
            </div>
          </Section>
        )}

        {/* ---------- more like this ---------- */}
        {similar.length > 0 && (
          <Section title='More like this'>
            <div className='md_similar'>
              {similar.map((movie) => {
                const name = movie.title || movie.name
                const movieYear = (movie.release_date || movie.first_air_date || '').slice(0, 4)
                return (
                  <a className='md_card' key={movie.id} href={`/title/${type}/${movie.id}`}>
                    <img src={`${IMG}/w342${movie.poster_path}`} alt={name} loading='lazy' />
                    <h3>{name}</h3>
                    <div className='md_chips'>
                      {movie.vote_average > 0 && (
                        <span>
                          <b className='md_star'>★</b> {movie.vote_average.toFixed(1)}
                        </span>
                      )}
                      {movieYear && <span>{movieYear}</span>}
                    </div>
                  </a>
                )
              })}
            </div>
          </Section>
        )}
      </main>
    </div>
  )
}

export default MovieDetails