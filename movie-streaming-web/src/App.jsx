import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header/Header'
import Footer from './components/Footer/Footer'
import Home from './pages/Home/Home'
import MovieDetails from './components/MovieDetails/MovieDetails'

function App() {
  return (
    <BrowserRouter>
      <Header />

      <Routes>
        <Route path='/' element={<Home />} />

        <Route path='/title/:type/:id' element={<MovieDetails />} />

        <Route path='*' element={<Navigate to='/' replace />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  )
}

export default App