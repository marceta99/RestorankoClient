import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/layouts/AppLayout'
import { ProtectedRoute } from '@/auth/ProtectedRoute'
import { HomeRedirect } from '@/pages/HomeRedirect'
import { LoginPage } from '@/pages/LoginPage'
import { ActivateAccountPage } from '@/pages/ActivateAccountPage'
import { ChainsListPage } from '@/pages/ChainsListPage'
import { CreateChainPage } from '@/pages/CreateChainPage'
import { ChainSettingsPage } from '@/pages/ChainSettingsPage'
import { SingleRestaurantPage } from '@/pages/SingleRestaurantPage'
import { CreateRestaurantPage } from '@/pages/CreateRestaurantPage'
import { ManagersPage } from '@/pages/ManagersPage'
import { CreateManagerPage } from '@/pages/CreateManagerPage'
import { SuppliersListPage } from '@/pages/SuppliersListPage'
import { CreateSupplierPage } from '@/pages/CreateSupplierPage'
import { SingleSupplierPage } from '@/pages/SingleSupplierPage'
import { ProductsListPage } from '@/pages/ProductsListPage'
import { CreateProductPage } from '@/pages/CreateProductPage'
import { SingleProductPage } from '@/pages/SingleProductPage'
import { CreateOrderPage } from '@/pages/CreateOrderPage'
import { OrderHistoryPage } from '@/pages/OrderHistoryPage'
import { ChainOrderHistoryPage } from '@/pages/ChainOrderHistoryPage'
import { PublicPriceUpdatePage } from '@/pages/PublicPriceUpdatePage'
import { ProfilePage } from '@/pages/ProfilePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/activate-account',
    element: <ActivateAccountPage />,
  },
  {
    path: '/price-updates/:token',
    element: <PublicPriceUpdatePage />,
  },
  {
    element: <AppLayout />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          { index: true, element: <HomeRedirect /> },
          { path: 'restaurants/new', element: <CreateRestaurantPage /> },
          { path: 'restaurants/:id', element: <SingleRestaurantPage /> },
          { path: 'restaurants/:restaurantId/orders/new', element: <CreateOrderPage /> },
          { path: 'restaurants/:restaurantId/orders/history', element: <OrderHistoryPage /> },
          { path: 'order-history', element: <ChainOrderHistoryPage /> },
          { path: 'chains', element: <ChainsListPage /> },
          { path: 'chains/new', element: <CreateChainPage /> },
          { path: 'chain-settings', element: <ChainSettingsPage /> },
          { path: 'managers', element: <ManagersPage /> },
          { path: 'managers/new', element: <CreateManagerPage /> },
          { path: 'suppliers', element: <SuppliersListPage /> },
          { path: 'suppliers/new', element: <CreateSupplierPage /> },
          { path: 'suppliers/:id', element: <SingleSupplierPage /> },
          { path: 'products', element: <ProductsListPage /> },
          { path: 'products/new', element: <CreateProductPage /> },
          { path: 'products/:id', element: <SingleProductPage /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
