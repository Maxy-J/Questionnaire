// Imports React's StrictMode feature for highlighting potential problems.
import { StrictMode } from 'react'

// Imports createRoot to render the React application into the webpage.
import { createRoot } from 'react-dom/client'

// Imports the CSS file containing global styling.
import './index.css'

// Imports the main App component.
import App from './App.jsx'

// Finds the HTML element with the ID "root" and renders the React application inside it.
createRoot(document.getElementById('root')).render(
  // Wraps the application in StrictMode to help identify potential React issues.
  <StrictMode>
    {/* Displays the main App component. */}
    <App />
  </StrictMode>,
)
