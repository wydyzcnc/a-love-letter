import Vue from 'vue'
import VueRouter from 'vue-router'
import IndexPage from '@/components/IndexPage'
import MainHomePage from '@/components/MainHomePage'
import LfxListPage from '@/components//LfxListPage'
import LfxDetailPage from '@/components/LfxDetailPage'
import YiErListPage from '@/components/YiErListPage'
import YiErLetterPage from '@/components/YiErLetterPage'
import BuBuListPage from '@/components/BuBuListPage'
import BuBuLetterPage from '@/components/BuBuLetterPage'
import HomePage from '@/components/HomePage'
import MusicPlayerPage from '@/components/MusicPlayerPage'
import SnakeGamePage from '@/components/SnakeGamePage'
import FlightGamePage from '@/components/FlightGamePage'
import SnowChristmas from '@/components/zll/SnowChristmas'


Vue.use(VueRouter)

const router = new VueRouter({
	mode: 'hash',
	base: __dirname,
	//路由映射map
	routes: [
		{ path: '/', redirect: '/index' },
		{ path: '*', redirect: '/index' },
		{
			path: '/index',
			name: 'IndexPage',
			component: IndexPage
		},
		{
			path: '/',
			name: 'MainHomePage',
			component: MainHomePage,
			children: [
				{
					path: '/lfx-list',
					name: 'LfxListPage',
					component: LfxListPage
				},
				{
					path: '/lfx-detail',
					name: 'LfxDetailPage',
					component: LfxDetailPage
				},
				{
					path: '/yier-list',
					name: 'YiErListPage',
					component: YiErListPage
				},
				{
					path: '/yier-letter',
					name: 'YiErLetterPage',
					component: YiErLetterPage
				},
				{
					path: '/bubu-list',
					name: 'BuBuListPage',
					component: BuBuListPage
				},
				{
					path: '/bubu-letter',
					name: 'BuBuLetterPage',
					component: BuBuLetterPage
				},
				{
					path: '/love-lfx',
					name: 'HomePage',
					component: HomePage
				},
				{
					path: '/music-player',
					name: 'MusicPlayerPage',
					component: MusicPlayerPage
				},
				{
					path: '/snake-game',
					name: 'SnakeGamePage',
					component: SnakeGamePage
				},
				{
					path: '/flight-game',
					name: 'FlightGamePage',
					component: FlightGamePage
				}
			]
		},
		{
			path: '/zll/1518',
			name: 'SnowChristmas',
			component: SnowChristmas
		}
	]
});

export default router;