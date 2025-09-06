import { createRouter, createWebHistory } from 'vue-router'
import Layout from '../LayoutView.vue'
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'layout',
      component: Layout,
      alias: '/layout',
      children:[
        {
          path:'/userMange',
          name:'userMange',
          component:()=>import('../components/userManage.vue')
        },
        {
          path:'/carousel_add',
          name:'carousel_add',
          component:()=>import('../components/carousel_add.vue')
        } ,
        {
          path:'/carousel_list',
          name:'carousel_list',
          component:()=>import('../components/carousel_list.vue')
        },
        {
          path:'/announcement_view',
          name:'announcement_view',
          component:()=>import('../components/announcement_view.vue')
        },
        {
          path:'/chapter_review',
          name:'chapter_review',
          component:()=>import('../components/chapter_review.vue')
        },
        {
          path:'/novel_review',
          name:'novel_review',
          component:()=>import('../components/novel_review.vue')
        },
        {
         path:'/comment_management', 
         name:'comment_management',
         component:()=>import('../components/CommentManagement.vue')
        },
        {
          path:'reply_management',
          name:'reply_management',
          component:()=>import('../components/ReplyManagement.vue')
        }
    ]
  },
    {
      path: '/home',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
    },
    {
      path: '/Login',
      name: 'Login',
      component: () => import('../views/LoginView.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/registerView.vue'),
    },

  ],
})

export default router
