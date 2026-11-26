import React from 'react'
import './Header.css'
import PhonoFilmLogo from '../../assets/img/phonofilm.jpg'
import SearchIcon from '@mui/icons-material/Search'
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined'
import LibraryBooksOutlinedIcon from '@mui/icons-material/LibraryBooksOutlined'
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined'
import AppsIcon from '@mui/icons-material/Apps'
import TheatersOutlinedIcon from '@mui/icons-material/TheatersOutlined'
import TvOutlinedIcon from '@mui/icons-material/TvOutlined'
import FaceOutlinedIcon from '@mui/icons-material/FaceOutlined'
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined'

export default function Header() {
  return (
    <div className="header_outer_container">
      <div className="header_container">
        {/* ---------- Top row ---------- */}
        <div className="header_top">
          <div className="header_logo">
            <img src={PhonoFilmLogo} alt="PhonoFilm Logo" />
          </div>

          <div className="header_search">
            <SearchIcon className="header_search_icon" />
            <input type="text" placeholder="Search Movies" />
          </div>

          <div className="header_nav">
            <ul>
              <li className="header_nav_btn">
                <GridViewOutlinedIcon />
                <span>Browse</span>
              </li>
              <li className="header_nav_btn">
                <LibraryBooksOutlinedIcon />
                <span>Collections</span>
              </li>
              <li className="header_nav_btn">
                <PersonOutlineIcon />
                <span>Sign in</span>
              </li>
            </ul>
          </div>
        </div>

        {/* ---------- Category row ---------- */}
        <div className="header_categories">
          <ul>
            <li className="category_pill active">
              <AppsIcon />
              <span>All</span>
            </li>
            <li className="category_pill">
              <TheatersOutlinedIcon />
              <span>Movie</span>
            </li>
            <li className="category_pill">
              <TvOutlinedIcon />
              <span>TV Show</span>
            </li>
            <li className="category_pill">
              <FaceOutlinedIcon />
              <span>Anime</span>
            </li>
            <li className="category_pill">
              <PublicOutlinedIcon />
              <span>Asian</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
