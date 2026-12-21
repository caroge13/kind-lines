import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppGate } from './pages/AppGate'
import { JoinWorldPage } from './pages/JoinWorldPage'
import { SessionProvider } from './session/SessionProvider'

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Routes>
          <Route path="/join/:token" element={<JoinWorldPage />} />
          <Route path="*" element={<AppGate />} />
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  )
}
