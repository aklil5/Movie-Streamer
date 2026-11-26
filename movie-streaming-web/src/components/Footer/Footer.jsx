import React from 'react'
import './Footer.css'
import AndroidIcon from '@mui/icons-material/Android'
import DesktopWindowsOutlinedIcon from '@mui/icons-material/DesktopWindowsOutlined'
import WindowIcon from '@mui/icons-material/Window'
import AppleIcon from '@mui/icons-material/Apple'
import HeadsetMicOutlinedIcon from '@mui/icons-material/HeadsetMicOutlined'
import FavoriteIcon from '@mui/icons-material/Favorite'

const APPS = [
  { name: 'Android',    note: 'Phone',     Icon: AndroidIcon,                href: '#' },
  { name: 'Android TV', note: 'APK',       Icon: DesktopWindowsOutlinedIcon, href: '#' },
  { name: 'Windows',    note: 'Installer', Icon: WindowIcon,                 href: '#' },
  { name: 'macOS',      note: 'App',       Icon: AppleIcon,                  href: '#' },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer_container">
        <h3 className="footer_title">Get the app</h3>

        <ul className="footer_apps">
          {APPS.map(({ name, note, Icon, href }) => (
            <li key={name}>
              <a className="footer_app" href={href}>
                <Icon className="footer_app_icon" />
                <span className="footer_app_name">{name}</span>
                <span className="footer_app_note">{note}</span>
              </a>
            </li>
          ))}
        </ul>

        <a className="footer_support" href="#">
          <HeadsetMicOutlinedIcon />
          <span>Contact support</span>
        </a>

        <p className="footer_credit">
          Made with <FavoriteIcon className="footer_heart" /> by Aklil
        </p>
      </div>
    </footer>
  )
}