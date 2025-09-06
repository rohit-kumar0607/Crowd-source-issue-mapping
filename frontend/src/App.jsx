import './App.css';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import MainLayout from './Components/MainLayout';
import IssueFeed from './Components/IssueFeed';
import Heatmap from './Components/Heatmap'; // Create this if not present

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />
      },
      {
        path: 'dashboard',
        element: <IssueFeed />
      },
      {
        path: 'heatmap',
        element: <Heatmap />
      }
    ]
  }
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;