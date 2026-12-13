import { createWebHashHistory } from 'vue-router';

import Home from './pages/Home.vue';
import Checkout from './pages/Checkout.vue';
import Wishlist from './pages/Wishlist.vue';
import Success from './pages/Success.vue';
import Rate from './pages/Rate.vue';
import Login from './pages/Login.vue';
import Admin from './pages/Admin.vue';
import SingleProduct from './pages/SingleProduct.vue';
import AdminProducts from './pages/AdminProducts.vue';
import AdminBrandConfig from './pages/AdminBrandConfig.vue';
import AdminCategories from './pages/AdminCategories.vue';
import AdminCoupons from './pages/AdminCoupons.vue';
import AdminDeliveryConfig from './pages/AdminDeliveryConfig.vue';
import AdminOrders from './pages/AdminOrders.vue';
import AdminSiteConfig from './pages/AdminSiteConfig.vue';
import AdminSlides from './pages/AdminSlides.vue';
import AdminUpdates from './pages/AdminUpdates.vue';
import AdminImages from './pages/AdminImages.vue';
import CategoryProducts from './pages/CategoryProducts.vue';

const routes = [
  {
    path: '/',
    component: Home,
  },
  {
    path: '/checkout',
    component: Checkout,
  },
  {
    path: '/wishlist',
    component: Wishlist,
  },
  {
    path: '/product/:name',
    component: SingleProduct,
  },
  {
    path: '/category/:name',
    component: CategoryProducts,
  },
  {
    path: '/success/:id',
    component: Success,
  },
  {
    path: '/rate/:id',
    component: Rate,
  },
  {
    path: '/login',
    component: Login,
  },
  {
    path: '/admin',
    component: Admin,
    children: [
      {
        path: '',
        redirect: '/admin/products',
      },
      {
        path: 'products',
        component: AdminProducts,
        name: 'products-config',
      },
      {
        path: 'images',
        component: AdminImages,
        name: 'images-config',
      },
      {
        path: 'brand-config',
        component: AdminBrandConfig,
        name: 'brand-config',
      },
      {
        path: 'categories',
        component: AdminCategories,
        name: 'categories-config',
      },
      {
        path: 'coupons',
        component: AdminCoupons,
        name: 'coupons-config',
      },
      {
        path: 'delivery-config',
        component: AdminDeliveryConfig,
        name: 'delivery-config',
      },
      {
        path: 'orders',
        component: AdminOrders,
        name: 'orders-config',
      },
      {
        path: 'site-config',
        component: AdminSiteConfig,
        name: 'site-config',
      },
      {
        path: 'slides',
        component: AdminSlides,
        name: 'slides-config',
      },
      {
        path: 'updates',
        component: AdminUpdates,
        name: 'updates-config',
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

export const configs = {
  history: createWebHashHistory(),
  routes,
};
