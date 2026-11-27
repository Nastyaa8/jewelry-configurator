import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // <-- Добавили импорт
import App from './App.jsx'
import './index.css'
import { CartProvider } from './context/CartContext.jsx'
import { FavoritesProvider } from './context/FavoritesContext.jsx'
import { AppProvider } from './context/AppContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <CartProvider><FavoritesProvider><AppProvider><App /></AppProvider></FavoritesProvider></CartProvider>
  </BrowserRouter>,
)
