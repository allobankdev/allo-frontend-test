import RocketDetail from './pages/RocketDetail'
import RocketList from './pages/RocketList'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

const App = () => {
  return (
      <BrowserRouter>
            <Routes>

                <Route path="/" element={<RocketList />} />
                <Route path="/rockets/:id" element={<RocketDetail />} />

            </Routes>
        </BrowserRouter>
  )
}

export default App